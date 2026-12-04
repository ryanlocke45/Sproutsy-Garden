import { forwardRef, useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { copy } from '@/copy';
import { SPECIES_GROUPS, groupPicture, searchSpecies, speciesInGroup, type Species, type SpeciesGroup } from '@/data/species';
import { PLANT_LIMITS } from '@/lib/gardenActions';
import { INPUT, LABEL } from '@/ui/form';

export type Choice = { speciesId: string; custom: null } | { speciesId: null; custom: string };

const ROW = 'flex min-h-12 w-full items-center gap-3 rounded-sm px-3 py-2 text-left hover:bg-leaf-50';

function SpeciesRow({ s, onPick }: { s: Species; onPick: (c: Choice) => void }) {
  return (
    <li>
      <button type="button" className={ROW} onClick={() => onPick({ speciesId: s.id, custom: null })}>
        <img src={groupPicture(s.group)} alt="" aria-hidden="true" className="h-10 w-8 flex-none rounded-sm object-cover" />
        <span className="min-w-0">
          <span className="block break-words text-body font-semibold">{s.common}</span>
          <span className="block break-words text-caption italic text-muted">{s.scientific}</span>
        </span>
      </button>
    </li>
  );
}

/**
 * Step one of Add plant: search the species list (common, scientific and other names), browse it by kind, or use the
 * typed text as a custom name. The search field is the ref, so the screen can put focus back on it.
 */
export const PickPlant = forwardRef<HTMLInputElement, { onPick: (c: Choice) => void }>(function PickPlant({ onPick }, ref) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<SpeciesGroup | null>(null);
  const [tooLong, setTooLong] = useState(false);
  const typed = query.trim();
  const results = useMemo(() => searchSpecies(query), [query]);

  const useTyped = () => {
    if ([...typed].length > PLANT_LIMITS.customSpecies) { setTooLong(true); return; }
    onPick({ speciesId: null, custom: typed });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="plant-search" className={LABEL}>{copy.add.searchLabel}</label>
        <div className="relative">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input id="plant-search" ref={ref} type="search" className={`${INPUT} pl-10`} value={query} placeholder={copy.add.searchPlaceholder}
            autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search"
            onChange={(e) => { setQuery(e.target.value); setTooLong(false); }} />
        </div>
      </div>

      {typed !== '' && (
        <div className="space-y-2">
          {results.length > 0
            ? <ul aria-label={copy.add.resultsLabel} className="divide-y divide-leaf-700/10 rounded-md bg-paper">{results.map((s) => <SpeciesRow key={s.id} s={s} onPick={onPick} />)}</ul>
            : <p className="text-small text-muted">{copy.add.noMatch}</p>}
          <button type="button" onClick={useTyped}
            className="flex min-h-12 w-full items-center rounded-md border-[1.5px] border-dashed border-leaf-700/30 px-3.5 py-2 text-left text-small font-semibold text-leaf-800 hover:bg-leaf-50">
            <span className="min-w-0 break-words">{copy.add.useCustom(typed)}</span>
          </button>
          {tooLong && <p role="alert" className="rounded-sm bg-attention/10 p-3 text-small text-attention">{copy.add.errors.name_long}</p>}
        </div>
      )}

      {typed === '' && group === null && (
        <section aria-labelledby="browse-heading">
          <h2 id="browse-heading" className="mb-2 font-display text-name font-medium">{copy.add.browseHeading}</h2>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SPECIES_GROUPS.map((g) => (
              <li key={g}>
                <button type="button" onClick={() => setGroup(g)} className="flex w-full flex-col overflow-hidden rounded-md bg-paper text-left shadow-[0_1px_0_rgba(40,52,36,.06)] hover:bg-leaf-50">
                  <img src={groupPicture(g)} alt="" aria-hidden="true" className="aspect-[4/3] w-full object-cover" />
                  <span className="px-3 py-2">
                    <span className="block text-small font-semibold">{copy.add.groups[g]}</span>
                    <span className="block text-caption text-muted">{copy.add.groupCount(speciesInGroup(g).length)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {typed === '' && group !== null && (
        <section aria-labelledby="group-heading" className="space-y-2">
          <button type="button" onClick={() => setGroup(null)} className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-leaf-700">
            <ArrowLeft size={18} aria-hidden="true" />{copy.add.allGroups}
          </button>
          <h2 id="group-heading" className="font-display text-name font-medium">{copy.add.groups[group]}</h2>
          <ul className="divide-y divide-leaf-700/10 rounded-md bg-paper">{speciesInGroup(group).map((s) => <SpeciesRow key={s.id} s={s} onPick={onPick} />)}</ul>
        </section>
      )}
    </div>
  );
});
