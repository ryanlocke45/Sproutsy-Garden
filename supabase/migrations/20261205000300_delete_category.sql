/*
# Deleting a room (category) moves its plants, in one step on the server

## Plain-English summary
A room is deleted by calling delete_category(household, room, move_to). In one transaction it moves every plant
of the household that is still in the room (including plants added on another phone that this phone has never
seen) to `move_to`, then deletes the room. Plants are never deleted.

If `move_to` is gone (another phone of the household deleted it meanwhile), the plants go to the first remaining
room in house order instead, and the answer says so, so the app can tell the person where they went.
The last room of a household is never deleted: the answer says `last_category` and nothing changes.
A room that is already gone (deleted on another phone first) is not an error: the answer says it wasn't deleted
here, and its plants stay where that phone moved them.

## Security
- SECURITY INVOKER: every read and write goes through the caller's row security, and the household named must be
  the caller's own (my_household_id()); any other household is answered with `not_in_household` and nothing changes.
- Only signed-in people can call it (anon and PUBLIC have no EXECUTE).
- Concurrent deletes in one household are serialised: the household's rooms are locked (FOR UPDATE) first, so two
  phones deleting the last two rooms at once can't leave the household without a room, and a move can't target a
  room another call is deleting.

## Purely additive
A new function only; no table, column or policy changes. The plain table DELETE stays as it was.
*/

CREATE FUNCTION public.delete_category(p_household_id uuid, p_id uuid, p_move_to uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  hid uuid := public.my_household_id();
  target uuid;
  target_name text;
  moved integer;
BEGIN
  IF p_household_id IS NULL OR p_id IS NULL OR p_move_to IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid');
  END IF;
  IF hid IS NULL OR hid <> p_household_id THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_in_household');
  END IF;

  -- One delete at a time per household (see Security).
  PERFORM 1 FROM public.categories c WHERE c.household_id = hid ORDER BY c.id FOR UPDATE;

  IF NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_id AND c.household_id = hid) THEN
    RETURN jsonb_build_object('ok', true, 'deleted', false);
  END IF;

  SELECT c.id, c.name INTO target, target_name
    FROM public.categories c WHERE c.id = p_move_to AND c.household_id = hid AND c.id <> p_id;
  IF target IS NULL THEN
    -- The chosen room is gone: the first remaining room in house order (the app sorts the same way).
    SELECT c.id, c.name INTO target, target_name
      FROM public.categories c WHERE c.household_id = hid AND c.id <> p_id
      ORDER BY c.position, c.name COLLATE "C", c.id
      LIMIT 1;
  END IF;
  IF target IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'last_category');
  END IF;

  UPDATE public.plants p SET category_id = target WHERE p.household_id = hid AND p.category_id = p_id;
  GET DIAGNOSTICS moved = ROW_COUNT;
  DELETE FROM public.categories c WHERE c.id = p_id AND c.household_id = hid;

  RETURN jsonb_build_object(
    'ok', true, 'deleted', true, 'moved_to', target, 'moved_to_name', target_name,
    'fallback', target <> p_move_to, 'moved', moved
  );
END;
$$;

REVOKE ALL ON FUNCTION public.delete_category(uuid, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_category(uuid, uuid, uuid) TO authenticated;
