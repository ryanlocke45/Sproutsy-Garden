/*
# Households: one shared garden per household, invite codes, joining and leaving

## Plain-English summary
Every person belongs to exactly one active household, and the whole garden belongs to the household.
The owner can invite up to 3 more people with a short code that works once and lasts 7 days. Someone who
joins can bring their plants along or leave them behind in their own (now dormant) household, which they
get back if they leave or are removed. Adapted from SpendFolio's household sharing and join hardening
(20261023112507, 20261023113546).

## Tables
- households: id, name (1-60), owner_id, dormant, created_at.
- household_members: id (random key), household_id, user_id (UNIQUE: one active
  household per person), role (owner/member), display_name (1-40), joined_at. One owner per household.
- household_invites: single-use codes (8 characters, no look-alikes), 7 days.
- join_attempts: failed join attempts, for the 10-per-hour limit. Rows older than a day are pruned.

## Functions (SECURITY DEFINER, search_path '', callable by signed-in users only)
- my_household_id(), ensure_household(p_display_name), create_household_invite(), current_household_invite(),
  join_household_with_code(p_code, p_bring_plants), leave_household(), remove_household_member(p_user_id),
  rename_household(p_name), set_display_name(p_name).
- join_household_with_code RETURNS jsonb ({ok, household_id} or {ok: false, error}) instead of raising:
  a raised error rolls back the failed-attempt row, which would make the wrong-code limit useless
  (the lesson of SpendFolio's 20261023113546).
- Internal helpers (prefixed _) cannot be called by any client role.

## Security
- Row security on every table. households and household_members can be read by people in the same
  household and changed only through the functions. Invites and join attempts have no client access.
- anon has no privileges on any table or function here.
- household_members is not published for realtime (see 20261205000200_garden.sql); the app refreshes the
  member list on pull and resume.
- households.owner_id is ON DELETE RESTRICT: deleting an owner's account is refused rather than wiping the
  shared garden.

## Locking (no two membership changes can interleave)
- Every function that changes a person's membership first takes that person's advisory lock.
- Then it locks the household rows it reads or changes (FOR UPDATE), several at once in id order (no
  deadlock when two owners join each other), and re-checks its conditions under those locks.
- Inserting a garden row takes a key-share lock on its household, so rows can't slip into a household
  while it is being moved, left dormant or deleted.
*/

-- ---------------------------------------------------------------- tables

CREATE TABLE public.households (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Our Garden' CHECK (char_length(name) BETWEEN 1 AND 60),
  -- RESTRICT: deleting an owner's account must never wipe the garden its members share. Account
  -- deletion with a hand-over is later work.
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  dormant boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX households_owner_idx ON public.households (owner_id);

-- A random id as the key, so no identifier built from household and user ids is ever needed elsewhere.
CREATE TABLE public.household_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'member')),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 40),
  joined_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX household_members_household_idx ON public.household_members (household_id);
CREATE UNIQUE INDEX household_members_one_owner_idx ON public.household_members (household_id) WHERE role = 'owner';

CREATE TABLE public.household_invites (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9]{8}$'),
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
  used_at timestamptz,
  used_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  revoked_at timestamptz
);
CREATE INDEX household_invites_household_idx ON public.household_invites (household_id);

CREATE TABLE public.join_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX join_attempts_user_idx ON public.join_attempts (user_id, attempted_at);
CREATE INDEX join_attempts_time_idx ON public.join_attempts (attempted_at);

ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.join_attempts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.households, public.household_members, public.household_invites, public.join_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.households, public.household_members TO authenticated;

-- ---------------------------------------------------------------- my_household_id

CREATE FUNCTION public.my_household_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT m.household_id FROM public.household_members m WHERE m.user_id = (SELECT auth.uid());
$$;

CREATE POLICY households_select ON public.households FOR SELECT TO authenticated
  USING (id = (SELECT public.my_household_id()));
CREATE POLICY household_members_select ON public.household_members FOR SELECT TO authenticated
  USING (household_id = (SELECT public.my_household_id()));

-- ---------------------------------------------------------------- internal helpers (no client access)

-- Serialises every change to one person's membership (two tabs signing in, a join racing a removal).
CREATE FUNCTION public._lock_person(p_uid uuid)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
  SELECT pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('household-person:' || p_uid::text, 0));
$$;

-- Locks households (FOR UPDATE) in id order. NULLs are ignored.
CREATE FUNCTION public._lock_households(p_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  hid uuid;
BEGIN
  FOR hid IN SELECT DISTINCT x FROM unnest(p_ids) AS x WHERE x IS NOT NULL ORDER BY x LOOP
    PERFORM 1 FROM public.households h WHERE h.id = hid FOR UPDATE;
  END LOOP;
END;
$$;

-- Trimmed, at most 40 characters; otherwise the part of the email before '@'; otherwise 'Gardener'.
CREATE FUNCTION public._display_name(p_uid uuid, p_name text)
RETURNS text
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
DECLARE
  v text := pg_catalog.left(pg_catalog.btrim(coalesce(p_name, ''), E' \t\r\n'), 40);
BEGIN
  IF v = '' THEN
    SELECT pg_catalog.left(pg_catalog.btrim(pg_catalog.split_part(coalesce(u.email, ''), '@', 1)), 40) INTO v
    FROM auth.users u WHERE u.id = p_uid;
  END IF;
  RETURN CASE WHEN coalesce(v, '') = '' THEN 'Gardener' ELSE v END;
END;
$$;

-- Puts a person with no membership back in their dormant household (as owner), or creates a new household
-- with the default categories.
CREATE FUNCTION public._restore_household(p_uid uuid, p_display_name text)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  hid uuid;
BEGIN
  SELECT h.id INTO hid FROM public.households h
  WHERE h.owner_id = p_uid AND h.dormant
  ORDER BY h.created_at DESC
  LIMIT 1;

  IF hid IS NOT NULL THEN
    UPDATE public.households h SET dormant = false WHERE h.id = hid;
  ELSE
    INSERT INTO public.households (name, owner_id) VALUES ('Our Garden', p_uid) RETURNING id INTO hid;
    INSERT INTO public.categories (household_id, name, is_outdoor, position)
    SELECT hid, d.name, d.is_outdoor, (d.ord - 1)::int
    FROM unnest(
      ARRAY['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse'],
      ARRAY[false, false, false, false, false, true, true]
    ) WITH ORDINALITY AS d(name, is_outdoor, ord);
  END IF;

  INSERT INTO public.household_members (household_id, user_id, role, display_name)
  VALUES (hid, p_uid, 'owner', public._display_name(p_uid, p_display_name));
  RETURN hid;
END;
$$;

-- Takes a member out of their household (the garden stays there) and gives them their own household back.
CREATE FUNCTION public._detach_member(p_uid uuid)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  dn text;
BEGIN
  DELETE FROM public.household_members m WHERE m.user_id = p_uid RETURNING m.display_name INTO dn;
  RETURN public._restore_household(p_uid, dn);
END;
$$;

-- 8 characters from ABCDEFGHJKMNPQRSTUVWXYZ23456789 (31 symbols), unbiased: bytes >= 248 are skipped.
CREATE FUNCTION public._new_invite_code()
RETURNS text
LANGUAGE plpgsql
VOLATILE
SET search_path = ''
AS $$
DECLARE
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  -- Fully random bytes of a v4 uuid (6 and 8 carry the version and variant bits).
  usable constant int[] := ARRAY[0, 1, 2, 3, 4, 5, 7, 9, 10, 11, 12, 13, 14, 15];
  raw bytea;
  b int;
  i int;
  out text := '';
BEGIN
  WHILE pg_catalog.length(out) < 8 LOOP
    raw := pg_catalog.uuid_send(pg_catalog.gen_random_uuid());
    FOREACH i IN ARRAY usable LOOP
      b := pg_catalog.get_byte(raw, i);
      IF b < 248 AND pg_catalog.length(out) < 8 THEN
        out := out || pg_catalog.substr(alphabet, (b % 31) + 1, 1);
      END IF;
    END LOOP;
  END LOOP;
  RETURN out;
END;
$$;

-- Records a failed join attempt (so it counts towards the limit) and returns the error result.
CREATE FUNCTION public._join_failed(p_uid uuid, p_error text)
RETURNS jsonb
LANGUAGE sql
SET search_path = ''
AS $$
  INSERT INTO public.join_attempts (user_id) VALUES (p_uid);
  SELECT pg_catalog.jsonb_build_object('ok', false, 'error', p_error);
$$;

-- ---------------------------------------------------------------- client functions

CREATE FUNCTION public.ensure_household(p_display_name text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  hid uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  PERFORM public._lock_person(uid);
  SELECT m.household_id INTO hid FROM public.household_members m WHERE m.user_id = uid;
  IF hid IS NOT NULL THEN RETURN hid; END IF;
  RETURN public._restore_household(uid, p_display_name);
END;
$$;

CREATE FUNCTION public.create_household_invite()
RETURNS TABLE (code text, expires_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  hid uuid;
  new_code text;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  -- The caller's own membership can't change while we hold this (their joins take it too).
  PERFORM public._lock_person(uid);
  SELECT m.household_id INTO hid FROM public.household_members m WHERE m.user_id = uid AND m.role = 'owner';
  IF hid IS NULL THEN RAISE EXCEPTION 'not_owner'; END IF;

  -- Same lock as a join, so the count can't change underneath us.
  PERFORM public._lock_households(ARRAY[hid]);
  IF (SELECT count(*) FROM public.household_members m WHERE m.household_id = hid) >= 4 THEN
    RAISE EXCEPTION 'household_full';
  END IF;

  UPDATE public.household_invites i SET revoked_at = now()
  WHERE i.household_id = hid AND i.used_at IS NULL AND i.revoked_at IS NULL;

  LOOP
    new_code := public._new_invite_code();
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.household_invites i WHERE i.code = new_code);
  END LOOP;

  INSERT INTO public.household_invites (code, household_id, created_by) VALUES (new_code, hid, uid);
  RETURN QUERY SELECT i.code, i.expires_at FROM public.household_invites i WHERE i.code = new_code;
END;
$$;

-- The owner's current unused code, if any (members and outsiders get nothing).
CREATE FUNCTION public.current_household_invite()
RETURNS TABLE (code text, expires_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT i.code, i.expires_at
  FROM public.household_invites i
  JOIN public.household_members m ON m.household_id = i.household_id
  WHERE m.user_id = (SELECT auth.uid()) AND m.role = 'owner'
    AND i.used_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > now()
  ORDER BY i.created_at DESC
  LIMIT 1;
$$;

CREATE FUNCTION public.join_household_with_code(p_code text, p_bring_plants boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  norm text;
  cur_hid uuid;
  cur_role text;
  dn text;
  target uuid;
  next_pos int;
  c record;
  match uuid;
  merged_from uuid[] := '{}';
  merged_into uuid[] := '{}';
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  PERFORM public._lock_person(uid);

  DELETE FROM public.join_attempts a WHERE a.attempted_at < now() - interval '1 day';
  IF (SELECT count(*) FROM public.join_attempts a WHERE a.user_id = uid AND a.attempted_at > now() - interval '1 hour') >= 10 THEN
    RETURN pg_catalog.jsonb_build_object('ok', false, 'error', 'too_many_attempts');
  END IF;

  SELECT m.household_id, m.role, m.display_name INTO cur_hid, cur_role, dn
  FROM public.household_members m WHERE m.user_id = uid;
  IF cur_role = 'member' THEN RETURN public._join_failed(uid, 'already_member'); END IF;
  -- Fast answer without locks; checked again under the locks below.
  IF cur_role = 'owner' AND EXISTS (SELECT 1 FROM public.household_members m WHERE m.household_id = cur_hid AND m.user_id <> uid) THEN
    RETURN public._join_failed(uid, 'owner_has_members');
  END IF;

  -- Accepts the code with or without the dash, in any case.
  norm := pg_catalog.upper(pg_catalog.regexp_replace(pg_catalog.left(coalesce(p_code, ''), 32), '[^A-Za-z0-9]', '', 'g'));
  IF pg_catalog.length(norm) <> 8 THEN RETURN public._join_failed(uid, 'invalid_code'); END IF;

  SELECT i.household_id INTO target
  FROM public.household_invites i JOIN public.households h ON h.id = i.household_id
  WHERE i.code = norm AND i.used_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > now() AND NOT h.dormant;
  IF target IS NULL THEN RETURN public._join_failed(uid, 'invalid_code'); END IF;
  IF target = cur_hid THEN RETURN public._join_failed(uid, 'already_member'); END IF;

  -- Lock the caller's household and the target, in id order (two owners joining each other can't
  -- deadlock). While we hold the caller's household nobody can join it, and while we hold the target its
  -- owner can't move away and nobody else can take the last place. Then re-check under the locks:
  -- someone may have joined the caller's household, or the target's owner may have left it dormant or
  -- deleted it (by joining elsewhere) after we read the code.
  PERFORM public._lock_households(ARRAY[cur_hid, target]);
  IF cur_hid IS NOT NULL AND EXISTS (SELECT 1 FROM public.household_members m WHERE m.household_id = cur_hid AND m.user_id <> uid) THEN
    RETURN public._join_failed(uid, 'owner_has_members');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.households h WHERE h.id = target AND NOT h.dormant) THEN
    RETURN public._join_failed(uid, 'invalid_code');
  END IF;
  IF (SELECT count(*) FROM public.household_members m WHERE m.household_id = target) >= 4 THEN
    RETURN public._join_failed(uid, 'household_full');
  END IF;

  -- Claim the code; only one person can ever use it.
  UPDATE public.household_invites i SET used_by = uid, used_at = now()
  WHERE i.code = norm AND i.used_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > now();
  IF NOT FOUND THEN RETURN public._join_failed(uid, 'invalid_code'); END IF;

  IF cur_hid IS NOT NULL THEN
    DELETE FROM public.household_members m WHERE m.user_id = uid;
    -- Nobody may join a household its owner has left behind.
    UPDATE public.household_invites i SET revoked_at = now()
    WHERE i.household_id = cur_hid AND i.used_at IS NULL AND i.revoked_at IS NULL;

    IF p_bring_plants THEN
      -- Categories: merge by lower(name) into the household's own, otherwise move them (appended in order).
      SELECT coalesce(max(t.position), -1) + 1 INTO next_pos FROM public.categories t WHERE t.household_id = target;
      FOR c IN SELECT k.id, k.name FROM public.categories k WHERE k.household_id = cur_hid ORDER BY k.position, k.created_at, k.id LOOP
        SELECT t.id INTO match FROM public.categories t
        WHERE t.household_id = target AND pg_catalog.lower(t.name) = pg_catalog.lower(c.name)
        ORDER BY t.position, t.created_at, t.id
        LIMIT 1;
        IF match IS NULL THEN
          UPDATE public.categories k SET household_id = target, position = next_pos WHERE k.id = c.id;
          next_pos := next_pos + 1;
        ELSE
          merged_from := merged_from || c.id;
          merged_into := merged_into || match;
        END IF;
      END LOOP;

      UPDATE public.plants p
      SET household_id = target,
          category_id = coalesce((SELECT mp.into_id FROM unnest(merged_from, merged_into) AS mp(from_id, into_id) WHERE mp.from_id = p.category_id), p.category_id)
      WHERE p.household_id = cur_hid;
      DELETE FROM public.categories k WHERE k.id = ANY (merged_from);
      UPDATE public.care_events e SET household_id = target WHERE e.household_id = cur_hid;
      UPDATE public.plant_photos f SET household_id = target WHERE f.household_id = cur_hid;
      DELETE FROM public.households h WHERE h.id = cur_hid;
    ELSE
      UPDATE public.households h SET dormant = true WHERE h.id = cur_hid;
    END IF;
  END IF;

  INSERT INTO public.household_members (household_id, user_id, role, display_name)
  VALUES (target, uid, 'member', public._display_name(uid, dn));

  RETURN pg_catalog.jsonb_build_object('ok', true, 'household_id', target);
END;
$$;

-- A member leaves; the shared garden stays. Returns the household the caller is in afterwards.
-- An owner who is alone stays where they are.
CREATE FUNCTION public.leave_household()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  hid uuid;
  r text;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  PERFORM public._lock_person(uid);
  SELECT m.household_id, m.role INTO hid, r FROM public.household_members m WHERE m.user_id = uid;
  IF hid IS NULL THEN RAISE EXCEPTION 'not_member'; END IF;
  -- Serialises with joins into this household (their member count) and with the owner's own join (its
  -- "alone?" check). The caller's membership itself is fixed by the person lock.
  PERFORM public._lock_households(ARRAY[hid]);
  IF r = 'owner' THEN
    IF EXISTS (SELECT 1 FROM public.household_members m WHERE m.household_id = hid AND m.user_id <> uid) THEN
      RAISE EXCEPTION 'owner_cannot_leave';
    END IF;
    RETURN hid;
  END IF;
  RETURN public._detach_member(uid);
END;
$$;

CREATE FUNCTION public.remove_household_member(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  hid uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT m.household_id INTO hid FROM public.household_members m WHERE m.user_id = uid AND m.role = 'owner';
  IF hid IS NULL THEN RAISE EXCEPTION 'not_owner'; END IF;
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'not_member'; END IF;
  PERFORM public._lock_person(p_user_id);
  PERFORM public._lock_households(ARRAY[hid]);
  -- Re-check under the locks.
  IF NOT EXISTS (SELECT 1 FROM public.household_members m WHERE m.user_id = uid AND m.household_id = hid AND m.role = 'owner') THEN
    RAISE EXCEPTION 'not_owner';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.household_members m WHERE m.user_id = p_user_id AND m.household_id = hid AND m.role = 'member') THEN
    RAISE EXCEPTION 'not_member';
  END IF;
  PERFORM public._detach_member(p_user_id);
END;
$$;

CREATE FUNCTION public.rename_household(p_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  hid uuid := public.my_household_id();
  v text := pg_catalog.btrim(coalesce(p_name, ''), E' \t\r\n');
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF hid IS NULL THEN RAISE EXCEPTION 'not_member'; END IF;
  IF pg_catalog.char_length(v) NOT BETWEEN 1 AND 60 THEN RAISE EXCEPTION 'invalid_name'; END IF;
  UPDATE public.households h SET name = v WHERE h.id = hid;
END;
$$;

CREATE FUNCTION public.set_display_name(p_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  v text := pg_catalog.btrim(coalesce(p_name, ''), E' \t\r\n');
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF pg_catalog.char_length(v) NOT BETWEEN 1 AND 40 THEN RAISE EXCEPTION 'invalid_name'; END IF;
  UPDATE public.household_members m SET display_name = v WHERE m.user_id = uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'not_member'; END IF;
END;
$$;

-- ---------------------------------------------------------------- privileges

REVOKE ALL ON FUNCTION public._lock_person(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._lock_households(uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._display_name(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._restore_household(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._detach_member(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._new_invite_code() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._join_failed(uuid, text) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.my_household_id() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ensure_household(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_household_invite() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.current_household_invite() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.join_household_with_code(text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.leave_household() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.remove_household_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rename_household(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_display_name(text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.my_household_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_household(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_household_invite() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_household_invite() TO authenticated;
GRANT EXECUTE ON FUNCTION public.join_household_with_code(text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.leave_household() TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_household_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rename_household(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_display_name(text) TO authenticated;
