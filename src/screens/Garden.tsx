import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, LayoutGrid, List, Plus, RotateCw, Search, Sprout, TriangleAlert, X } from 'lucide-react';
import { copy } from '@/copy';
import { speciesById } from '@/data/species';
import { useGarden } from '@/lib/garden';
import {
  GARDEN_SORTS, coverPhoto, readGardenPrefs, saveGardenPref, viewPlants, type GardenLayout, type GardenPlace, type GardenSort,
} from '@/lib/gardenView';
import { blobsMissing } from '@/lib/local/db';
import { hrefFor } from '@/lib/route';
import { logKind } from '@/lib/safeLog';
import { useOnline } from '@/lib/useOnline';
import { EmptyState } from '@/ui/EmptyState';
import { PlantCard } from '@/ui/PlantCard';

// A big garden is drawn in steps: the first screenful at once, the rest in small batches after each paint, so the first
// screen doesn't wait for 500 cards and scrolling isn't blocked by one long task (Review Focus 3).
const FIRST_BATCH = 48;
const BATCH = 48;

/**
 * How many of `length` cards to draw now: FIRST_BATCH, growing by BATCH after each paint until all are drawn. Only a
 * new `view` (search, filter or sort) starts from the top again. A re-read of the same view (a sync, a partner's
 * change, coming back to the app) keeps what is drawn, so the person keeps their place.
 */
function useDrawnCount(length: number, view: string): number {
  const [drawn, setDrawn] = useState({ view, n: FIRST_BATCH });
  const n = drawn.view === view ? drawn.n : FIRST_BATCH;
  useEffect(() => {
    if (n >= length) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => { timer = setTimeout(() => setDrawn({ view, n: n + BATCH }), 0); });
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [length, view, n]);
  return Math.min(n, length);
}

/** Offline: whether a cover photo of a shown plant isn't on the phone yet (then the screen says it shows once online). */
function useMissingOffline(online: boolean, paths: string[]): boolean {
  const key = paths.join('\n'); // by content: a re-read of the same garden doesn't check (or flicker) again
  const [missing, setMissing] = useState<{ key: string; missing: boolean } | null>(null);
  useEffect(() => {
    if (online) { setMissing(null); return; } // photos may be fetched meanwhile: ask again next time offline
    if (key === '') return;
    let alive = true;
    blobsMissing(key.split('\n')).then((m) => { if (alive) setMissing({ key, missing: m }); })
      .catch((e: unknown) => logKind('garden: check photos on phone', e));
    return () => { alive = false; };
  }, [online, key]);
  return !online && missing !== null && missing.key === key && missing.missing;
}

const chip = (on: boolean) =>
  `inline-flex h-11 flex-none items-center whitespace-nowrap rounded-pill px-4 text-small font-semibold transition-colors ${
    on ? 'bg-leaf-800 text-paper' : 'bg-paper text-leaf-900 shadow-[inset_0_0_0_1px_rgba(44,90,65,.12)] hover:bg-leaf-50'}`;

/** My Garden (spec §5.5): every plant in the household as a photo gallery, from the phone copy (works offline). */
export default function Garden() {
  const { plants, categories, eventsByPlant, photosByPlant, today, loaded, readFailed, retryRead } = useGarden();
  const online = useOnline();
  const [view, setView] = useState<GardenLayout>(() => readGardenPrefs().view);
  const [sort, setSort] = useState<GardenSort>(() => readGardenPrefs().sort);
  const [query, setQuery] = useState('');
  const [place, setPlace] = useState<GardenPlace>('all');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [archived, setArchived] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  // Typing stays responsive in a big garden: the list catches up with the query a moment later.
  const deferredQuery = useDeferredValue(query);

  const shown = useMemo(
    () => viewPlants(plants, { query: deferredQuery, sort, place, categoryId, archived }, { categories, species: speciesById }),
    [plants, deferredQuery, sort, place, categoryId, archived, categories],
  );
  const activeCount = useMemo(() => plants.filter((p) => p.archivedAt === null).length, [plants]);
  const rooms = useMemo(() => categories.filter((c) => place === 'all' || c.isOutdoor === (place === 'outdoor')), [categories, place]);
  const drawn = useDrawnCount(shown.length, JSON.stringify([deferredQuery, sort, place, categoryId, archived]));
  const covers = useMemo(() => shown.map((p) => coverPhoto(p, photosByPlant.get(p.id))), [shown, photosByPlant]);
  const coverThumbs = useMemo(() => covers.flatMap((ph) => (ph ? [ph.thumbPath] : [])), [covers]);
  const photosMissing = useMissingOffline(online, coverThumbs);

  if (readFailed) {
    return (
      <section className="pt-4">
        <h1 className="font-display text-title font-medium text-leaf-900">{copy.garden.title}</h1>
        <div role="alert">
          <EmptyState icon={<TriangleAlert size={28} />} title={copy.garden.readFailed} hint={copy.garden.readFailedHint}>
            <button type="button" onClick={retryRead}
              className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-pill bg-leaf-700 px-[18px] text-small font-semibold text-paper hover:bg-leaf-800">
              <RotateCw size={18} aria-hidden="true" />{copy.app.tryAgain}
            </button>
          </EmptyState>
        </div>
      </section>
    );
  }

  if (!loaded) return <p role="status" className="pt-10 text-center text-small text-muted">{copy.app.loading}</p>;

  const addPlantLink = (
    <a href={hrefFor('add')} className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-pill bg-leaf-700 px-[18px] text-small font-semibold text-paper hover:bg-leaf-800">
      <Plus size={18} aria-hidden="true" />{copy.garden.addPlant}
    </a>
  );

  if (plants.length === 0) {
    return (
      <section className="pt-4">
        <h1 className="font-display text-title font-medium text-leaf-900">{copy.garden.title}</h1>
        <EmptyState icon={<Sprout size={28} />} title={copy.garden.empty} hint={copy.garden.emptyHint}>{addPlantLink}</EmptyState>
      </section>
    );
  }

  const chooseView = (v: GardenLayout) => { setView(v); saveGardenPref('view', v); };
  const chooseSort = (s: GardenSort) => { setSort(s); saveGardenPref('sort', s); };
  const choosePlace = (p: GardenPlace) => {
    setPlace(p);
    // A room that isn't in that place is let go; All lets go of the room too.
    const room = categories.find((c) => c.id === categoryId);
    if (p === 'all' || (room && room.isOutdoor !== (p === 'outdoor'))) setCategoryId(null);
  };
  const filtered = deferredQuery.trim() !== '' || place !== 'all' || categoryId !== null;
  const count = archived ? copy.garden.archivedCount(shown.length)
    : filtered ? copy.garden.shown(shown.length, activeCount)
    : copy.garden.count(activeCount);
  // Every plant is archived: the garden is empty (with Add a plant), and the Archived chip still shows them.
  const onlyArchived = activeCount === 0 && !archived;

  return (
    <section className="pt-4">
      <header className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-title font-medium text-leaf-900">{copy.garden.title}</h1>
          <p data-testid="garden-count" aria-live="polite" className="text-small text-muted">{count}</p>
        </div>
        <div role="group" aria-label={copy.garden.viewLabel} className="flex flex-none rounded-pill bg-leaf-100 p-0.5">
          {([['grid', copy.garden.grid, LayoutGrid], ['list', copy.garden.list, List]] as const).map(([v, label, Icon]) => (
            <button key={v} type="button" aria-label={label} aria-pressed={view === v} onClick={() => chooseView(v)}
              className={`grid h-11 w-11 place-items-center rounded-pill text-leaf-800 ${view === v ? 'bg-paper shadow-[0_1px_3px_rgba(0,0,0,.12)]' : ''}`}>
              <Icon size={20} aria-hidden="true" />
            </button>
          ))}
        </div>
      </header>

      {photosMissing && <p data-testid="garden-offline" className="mt-3 rounded-md bg-leaf-50 px-3.5 py-2.5 text-small text-leaf-900">{copy.garden.offlinePhotos}</p>}

      <div className="mt-4 flex h-12 items-center gap-2.5 rounded-pill bg-paper pl-4 shadow-[inset_0_0_0_1px_rgba(44,90,65,.09)] focus-within:shadow-[inset_0_0_0_2px_var(--leaf-600)]">
        <Search size={20} className="flex-none text-muted" aria-hidden="true" />
        <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={copy.garden.searchLabel}
          placeholder={copy.garden.searchLabel} autoComplete="off" enterKeyHint="search"
          className="h-full min-w-0 flex-1 bg-transparent text-body text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
        {query !== '' && (
          <button type="button" aria-label={copy.garden.clearSearch} onClick={() => { setQuery(''); searchRef.current?.focus(); }}
            className="grid h-11 w-11 flex-none place-items-center rounded-pill text-muted hover:text-leaf-800">
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <div role="group" aria-label={copy.garden.filterLabel} className="-mx-5 mt-3 flex items-center gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        <button type="button" aria-pressed={place === 'all' && categoryId === null} onClick={() => choosePlace('all')} className={chip(place === 'all' && categoryId === null)}>{copy.garden.all}</button>
        <button type="button" aria-pressed={place === 'indoor'} onClick={() => choosePlace('indoor')} className={chip(place === 'indoor')}>{copy.garden.indoor}</button>
        <button type="button" aria-pressed={place === 'outdoor'} onClick={() => choosePlace('outdoor')} className={chip(place === 'outdoor')}>{copy.garden.outdoor}</button>
        <span className="h-6 w-px flex-none bg-leaf-700/15" aria-hidden="true" />
        {rooms.map((c) => (
          <button key={c.id} type="button" aria-pressed={categoryId === c.id} onClick={() => setCategoryId(categoryId === c.id ? null : c.id)} className={chip(categoryId === c.id)}>{c.name}</button>
        ))}
        <span className="h-6 w-px flex-none bg-leaf-700/15" aria-hidden="true" />
        <button type="button" aria-pressed={archived} onClick={() => setArchived(!archived)} className={chip(archived)}>{copy.garden.archived}</button>
      </div>

      <div className="mt-2 flex justify-end">
        {/* The native picker (every platform's own) lies transparent over a label that is as wide as the chosen sort. */}
        <label className="relative inline-flex h-11 items-center gap-1.5 rounded-pill px-3 text-small font-semibold text-leaf-700 focus-within:ring-2 focus-within:ring-leaf-600 hover:bg-leaf-50">
          <ArrowUpDown size={16} aria-hidden="true" />
          <span aria-hidden="true">{copy.garden.sorts[sort]}</span>
          <select value={sort} onChange={(e) => chooseSort(e.target.value as GardenSort)} aria-label={copy.garden.sortLabel}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0">
            {GARDEN_SORTS.map((s) => <option key={s} value={s}>{copy.garden.sorts[s]}</option>)}
          </select>
        </label>
      </div>

      {onlyArchived ? (
        <EmptyState icon={<Sprout size={28} />} title={copy.garden.empty} hint={copy.garden.emptyHint}>{addPlantLink}</EmptyState>
      ) : shown.length === 0 ? (
        deferredQuery.trim() !== ''
          ? <EmptyState icon={<Search size={28} />} title={copy.garden.noMatch(deferredQuery.trim())} hint={copy.garden.noMatchHint} />
          : <EmptyState icon={<Sprout size={28} />} title={archived ? copy.garden.noArchived : copy.garden.noneHere} />
      ) : (
        <ul data-testid="garden-list" data-view={view} aria-label={copy.garden.listLabel}
          className={view === 'grid' ? 'mt-2 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3' : 'mt-2 divide-y divide-leaf-700/10 rounded-lg bg-paper'}>
          {shown.slice(0, drawn).map((p, i) => (
            <li key={p.id} className="min-w-0">
              <PlantCard plant={p} view={view} today={today} events={eventsByPlant.get(p.id) ?? NO_EVENTS} photo={covers[i]} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const NO_EVENTS: never[] = [];
