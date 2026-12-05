/*
# Garden: categories, plants, care events, photos, photo storage and realtime

## Plain-English summary
Everything in the garden belongs to a household, and only people in that household can see or change it.
Ids are made on the phone (UUID v4), so sending the same change twice never makes a duplicate.
Each entry records who made it, and that can't be forged or changed later.

## Tables
- categories: rooms (1-40 characters), indoor/outdoor, house order (position).
- plants: species_id or custom_species (at least one), nickname, when it was acquired (and how precisely),
  how often to check it (1-365 days, default 7), snooze, notes, cover photo, archive.
- care_events: watered / skipped on a day, with an optional note.
- plant_photos: storage paths of the full photo and its thumbnail.

## Integrity
- A plant must be in a category of its own household; an event or photo must belong to a plant of its own
  household (triggers, so no household can link to another household's rows).
- created_by can't be changed after insert. updated_at is set on every update.

## Security
- Row security: select, insert, update and delete only where household_id = my_household_id(); inserts must
  also name the caller as created_by. anon has no privileges.
- Storage: private bucket plant-photos with paths {plant_id}/{photo_id}.jpg and {plant_id}/{photo_id}_thumb.jpg.
  Read, upload and delete only when that plant is in the caller's household. No household id in the path, so
  photos survive a "bring my plants" move.
- Realtime (as SpendFolio does it, 20261023120722 and 20261023122924): categories, plants, care_events and
  plant_photos are published. Each has a unique index on (household_id, id) as its REPLICA IDENTITY, so a
  DELETE notification carries household_id and the client's server-side filter `household_id=eq.<id>`
  applies to deletes as well as to inserts and updates. Inserts and updates are only delivered to people
  who can read the row (row security).
  Accepted residual (same as SpendFolio): Realtime can't apply row security to deletes, so a signed-in client
  that subscribes WITHOUT the household filter can still learn that another household deleted a row: its
  row id and, at most, its household_id (never the row content or any user id). The local Realtime tested
  here sends only the row id for deletes on tables with row security; the filter is applied server-side
  on the full replica identity before that. tests/db/realtime.test.ts pins this.
- household_members is NOT published: its rows hold user ids, and a deleted membership would announce who
  left which household. The app refreshes the member list on pull and resume instead.
*/

-- ---------------------------------------------------------------- tables

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40),
  is_outdoor boolean NOT NULL DEFAULT false,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX categories_household_idx ON public.categories (household_id, position);

CREATE TABLE public.plants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories(id),
  species_id text CHECK (char_length(species_id) BETWEEN 1 AND 100),
  custom_species text CHECK (char_length(custom_species) <= 80),
  nickname text CHECK (char_length(nickname) <= 60),
  acquired_on date NOT NULL DEFAULT current_date,
  acquired_precision text NOT NULL DEFAULT 'day' CHECK (acquired_precision IN ('day', 'month', 'year')),
  water_every_days int NOT NULL DEFAULT 7 CHECK (water_every_days BETWEEN 1 AND 365),
  snoozed_until date,
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  cover_photo_id uuid,
  archived_at timestamptz,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT plants_species_present CHECK (species_id IS NOT NULL OR custom_species IS NOT NULL)
);
CREATE INDEX plants_category_idx ON public.plants (category_id);

CREATE TABLE public.care_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  plant_id uuid NOT NULL REFERENCES public.plants(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('watered', 'skipped')),
  occurred_on date NOT NULL,
  note text CHECK (char_length(note) <= 500),
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX care_events_plant_idx ON public.care_events (plant_id, occurred_on);

CREATE TABLE public.plant_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  plant_id uuid NOT NULL REFERENCES public.plants(id) ON DELETE CASCADE,
  path text NOT NULL CHECK (char_length(path) <= 200),
  thumb_path text NOT NULL CHECK (char_length(thumb_path) <= 200),
  taken_at timestamptz NOT NULL DEFAULT now(),
  caption text CHECK (char_length(caption) <= 200),
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX plant_photos_plant_idx ON public.plant_photos (plant_id);

-- ---------------------------------------------------------------- triggers

CREATE FUNCTION public._set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public._set_updated_at();
CREATE TRIGGER plants_updated_at BEFORE UPDATE ON public.plants
  FOR EACH ROW EXECUTE FUNCTION public._set_updated_at();

-- created_by is who made the entry; nobody can rewrite it.
CREATE FUNCTION public._keep_created_by()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    RAISE EXCEPTION 'created_by_is_fixed' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER plants_keep_created_by BEFORE UPDATE OF created_by ON public.plants
  FOR EACH ROW EXECUTE FUNCTION public._keep_created_by();
CREATE TRIGGER care_events_keep_created_by BEFORE UPDATE OF created_by ON public.care_events
  FOR EACH ROW EXECUTE FUNCTION public._keep_created_by();
CREATE TRIGGER plant_photos_keep_created_by BEFORE UPDATE OF created_by ON public.plant_photos
  FOR EACH ROW EXECUTE FUNCTION public._keep_created_by();

-- A plant may only be in a category of its own household. Runs with the caller's rights: another
-- household's category is invisible to them, so it can never match.
CREATE FUNCTION public._check_plant_category()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = NEW.category_id AND c.household_id = NEW.household_id) THEN
    RAISE EXCEPTION 'category_not_in_household' USING ERRCODE = '23503';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER plants_category_in_household BEFORE INSERT OR UPDATE OF household_id, category_id ON public.plants
  FOR EACH ROW EXECUTE FUNCTION public._check_plant_category();

-- A care event or photo may only belong to a plant of its own household.
CREATE FUNCTION public._check_plant_link()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.plants p WHERE p.id = NEW.plant_id AND p.household_id = NEW.household_id) THEN
    RAISE EXCEPTION 'plant_not_in_household' USING ERRCODE = '23503';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER care_events_plant_in_household BEFORE INSERT OR UPDATE OF household_id, plant_id ON public.care_events
  FOR EACH ROW EXECUTE FUNCTION public._check_plant_link();
CREATE TRIGGER plant_photos_plant_in_household BEFORE INSERT OR UPDATE OF household_id, plant_id ON public.plant_photos
  FOR EACH ROW EXECUTE FUNCTION public._check_plant_link();

REVOKE ALL ON FUNCTION public._set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._keep_created_by() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._check_plant_category() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._check_plant_link() FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------- row security

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plant_photos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.categories, public.plants, public.care_events, public.plant_photos FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.plants, public.care_events, public.plant_photos TO authenticated;

CREATE POLICY categories_select ON public.categories FOR SELECT TO authenticated
  USING (household_id = (SELECT public.my_household_id()));
CREATE POLICY categories_insert ON public.categories FOR INSERT TO authenticated
  WITH CHECK (household_id = (SELECT public.my_household_id()));
CREATE POLICY categories_update ON public.categories FOR UPDATE TO authenticated
  USING (household_id = (SELECT public.my_household_id()))
  WITH CHECK (household_id = (SELECT public.my_household_id()));
CREATE POLICY categories_delete ON public.categories FOR DELETE TO authenticated
  USING (household_id = (SELECT public.my_household_id()));

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['plants', 'care_events', 'plant_photos'] LOOP
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (household_id = (SELECT public.my_household_id()))', t || '_select', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (household_id = (SELECT public.my_household_id()) AND created_by = (SELECT auth.uid()))', t || '_insert', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (household_id = (SELECT public.my_household_id())) WITH CHECK (household_id = (SELECT public.my_household_id()))', t || '_update', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (household_id = (SELECT public.my_household_id()))', t || '_delete', t);
  END LOOP;
END $$;

-- ---------------------------------------------------------------- photo storage

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('plant-photos', 'plant-photos', false, 10485760, ARRAY['image/jpeg'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

-- True when the first folder of an object name is the id of a plant in the caller's household.
-- A folder that isn't a uuid is simply refused (no cast error).
CREATE FUNCTION public.plant_folder_in_my_household(p_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  folder text := (storage.foldername(p_name))[1];
BEGIN
  IF folder IS NULL OR folder !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RETURN false;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.plants p
    WHERE p.id = folder::uuid AND p.household_id = public.my_household_id()
  );
END;
$$;
REVOKE ALL ON FUNCTION public.plant_folder_in_my_household(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.plant_folder_in_my_household(text) TO authenticated;

CREATE POLICY plant_photos_storage_select ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'plant-photos' AND public.plant_folder_in_my_household(name));
CREATE POLICY plant_photos_storage_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'plant-photos'
    AND name ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(_thumb)?\.jpg$'
    AND public.plant_folder_in_my_household(name)
  );
CREATE POLICY plant_photos_storage_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'plant-photos' AND public.plant_folder_in_my_household(name));

-- ---------------------------------------------------------------- realtime

DO $$
DECLARE
  t text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
  FOREACH t IN ARRAY ARRAY['categories', 'plants', 'care_events', 'plant_photos'] LOOP
    EXECUTE format('CREATE UNIQUE INDEX %I ON public.%I (household_id, id)', t || '_household_id_id_key', t);
    EXECUTE format('ALTER TABLE public.%I REPLICA IDENTITY USING INDEX %I', t, t || '_household_id_id_key');
    EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
  END LOOP;
END $$;
