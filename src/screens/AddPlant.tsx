import { useEffect, useMemo, useRef, useState } from 'react';
import { CloudOff } from 'lucide-react';
import { copy } from '@/copy';
import { displayName, groupPicture, speciesById } from '@/data/species';
import { useAuth } from '@/lib/auth';
import { useGarden } from '@/lib/garden';
import { PlantError, type PlantErrorKind } from '@/lib/gardenActions';
import { logKind } from '@/lib/safeLog';
import { useOnline } from '@/lib/useOnline';
import { Button } from '@/ui/Button';
import { JustAdded } from './addPlant/JustAdded';
import { lastRoom, rememberRoom } from './addPlant/lastRoom';
import { detailsInput, freshDetails, type Details } from './addPlant/details';
import { MoreDetails } from './addPlant/MoreDetails';
import { PhotoField } from './addPlant/PhotoField';
import { PickPlant, type Choice } from './addPlant/PickPlant';
import { RoomPicker } from './addPlant/RoomPicker';

// Where focus goes after a refusal: the field to fix. Fields in "More details" open it first.
const FIELD: Partial<Record<PlantErrorKind, string>> = {
  nickname_long: 'plant-nickname', notes_long: 'plant-notes', frequency: 'plant-every', acquired_year: 'plant-acquired', acquired_date: 'plant-acquired',
  watered_date: 'plant-watered',
};

/**
 * Add plant (spec §5.6): pick the plant (search, browse, or a custom name), then a photo, the room (the last one used is
 * chosen to start with) and Save; "More details" holds the optional fields. Saving works offline: the plant is written to
 * the phone copy and queued. After a save the form starts again for the next plant, in the same room.
 */
export default function AddPlant() {
  const { householdId } = useAuth();
  const { categories, today, actions } = useGarden();
  const online = useOnline();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [room, setRoom] = useState<string>('');
  const [details, setDetails] = useState<Details>(() => freshDetails(today));
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ kind: PlantErrorKind | 'failed'; text: string } | null>(null);
  const [status, setStatus] = useState('');
  const [added, setAdded] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const photoButton = useRef<HTMLButtonElement>(null);
  const [focusSearch, setFocusSearch] = useState(0);

  // The room to start with: the one picked last on this device, else the first in house order. A room deleted meanwhile
  // (on another phone) is never kept chosen.
  useEffect(() => {
    if (categories.some((c) => c.id === room)) return;
    const last = lastRoom(householdId);
    setRoom(categories.find((c) => c.id === last)?.id ?? categories[0]?.id ?? '');
  }, [categories, householdId, room]);

  useEffect(() => { if (focusSearch > 0) search.current?.focus(); }, [focusSearch]);
  // Moving to the second step puts focus at its top, so a screen reader starts there.
  useEffect(() => { if (choice) heading.current?.focus(); }, [choice]);

  const name = useMemo(() => (choice ? displayName({ nickname: null, speciesId: choice.speciesId, customSpecies: choice.custom }) : ''), [choice]);
  const roomName = categories.find((c) => c.id === room)?.name ?? '';

  const pick = (c: Choice) => { setChoice(c); setError(null); };
  const startOver = () => { setChoice(null); setError(null); setFocusSearch((n) => n + 1); };

  const showError = (err: unknown) => {
    const kind: PlantErrorKind | 'failed' = err instanceof PlantError ? err.kind : 'failed';
    if (kind === 'failed') logKind('add plant: save', err);
    setError({ kind, text: copy.add.errors[kind] });
    const field = kind === 'failed' ? undefined : FIELD[kind];
    if (field) {
      setDetailsOpen(true);
      setTimeout(() => document.getElementById(field)?.focus(), 0); // after "More details" has opened
    } else if (kind === 'photo') photoButton.current?.focus();
  };

  const save = async () => {
    if (!choice || busy) return;
    setBusy(true); setError(null);
    try {
      const id = await actions.addPlant({
        speciesId: choice.speciesId, customSpecies: choice.custom, categoryId: room, photo: photo ?? undefined, ...detailsInput(details),
      });
      rememberRoom(householdId, room);
      setStatus(copy.add.added(displayName({ nickname: details.nickname, speciesId: choice.speciesId, customSpecies: choice.custom }), roomName));
      setAdded(id);
      // Ready for the next plant, in the same room. The form is kept as typed when the save is refused.
      setChoice(null); setPhoto(null); setDetails(freshDetails(today)); setDetailsOpen(false);
      setFocusSearch((n) => n + 1);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const species = speciesById(choice?.speciesId);

  return (
    <section className="space-y-4 pt-4">
      <h1 ref={heading} tabIndex={-1} className="font-display text-title font-medium text-leaf-900 outline-none">{copy.add.title}</h1>
      {/* Always present, so going offline is read out; empty while online. */}
      <p role="status" data-testid="add-connection" className={online ? 'sr-only' : 'flex items-center gap-2 rounded-md bg-leaf-50 p-3 text-small text-leaf-800'}>
        {!online && <><CloudOff size={18} className="flex-none" aria-hidden="true" />{copy.add.offlineNote}</>}
      </p>
      <p role="status" data-testid="add-status" className={status ? 'rounded-sm bg-leaf-50 p-3 text-small text-leaf-800' : 'sr-only'}>{status}</p>
      {added && !choice && <JustAdded plantId={added} />}

      {!choice && <PickPlant ref={search} onPick={pick} />}

      {choice && (
        <form onSubmit={(e) => { e.preventDefault(); void save(); }} noValidate aria-label={copy.add.title} className="space-y-5">
          <div className="flex items-center gap-3 rounded-md bg-paper p-3">
            <img src={groupPicture(species?.group ?? 'custom')} alt="" aria-hidden="true" className="h-16 w-12 flex-none rounded-sm object-cover" />
            <div className="min-w-0 flex-1">
              <p data-testid="chosen-name" className="break-words font-display text-name font-medium">{name}</p>
              <p className="break-words text-caption italic text-muted">{species?.scientific ?? copy.add.customTag}</p>
            </div>
            <Button variant="text" onClick={startOver}>{copy.add.change}</Button>
          </div>

          <PhotoField ref={photoButton} photo={photo} name={name} onChange={(p) => { setPhoto(p); if (error?.kind === 'photo') setError(null); }} />
          <RoomPicker rooms={categories} value={room} onChange={setRoom} />
          <MoreDetails open={detailsOpen} onToggle={setDetailsOpen} value={details} onChange={setDetails} today={today} />

          {error && <p role="alert" className="rounded-sm bg-attention/10 p-3 text-small text-attention">{error.text}</p>}
          <Button type="submit" block disabled={busy || !room}>{busy ? copy.add.saving : copy.add.save}</Button>
        </form>
      )}
    </section>
  );
}
