import { memo } from 'react';
import { CalendarDays, Droplet } from 'lucide-react';
import { copy } from '@/copy';
import { displayName, speciesById } from '@/data/species';
import { ageLabel } from '@/lib/age';
import { cardCheck, lastWatered, relativeDay, shortDate, type GardenLayout } from '@/lib/gardenView';
import type { CareEvent, Day, Plant, PlantPhoto } from '@/lib/types';
import { PlantImage } from './PlantImage';

type Props = { plant: Plant; photo: PlantPhoto | null; events: CareEvent[]; today: Day; view: GardenLayout };

const words = { today: copy.garden.today, tomorrow: copy.garden.tomorrow };

/**
 * One plant in My Garden (spec §5.5): its photo, name, age in the garden, last watered, next check, and a dot when a
 * check is due or late. `grid`: a big photo with the details under it; `list`: a small photo beside them, with the
 * scientific name.
 */
export const PlantCard = memo(function PlantCard({ plant, photo, events, today, view }: Props) {
  const name = displayName(plant);
  const age = ageLabel(plant.acquiredOn, plant.acquiredPrecision, today).label;
  const watered = lastWatered(events);
  const check = cardCheck(plant, events, today);
  const dot = check?.attention
    ? <span data-testid="attention-dot" role="img" aria-label={copy.garden.needsCheck} title={copy.garden.needsCheck}
        className={view === 'grid'
          ? 'absolute right-3 top-3 h-3.5 w-3.5 rounded-full bg-attention shadow-[0_0_0_3px_var(--paper)]'
          : 'ml-2 inline-block h-2.5 w-2.5 flex-none rounded-full bg-attention'} />
    : null;
  const iconClass = 'flex-none text-leaf-600';

  if (view === 'grid') {
    return (
      <article data-testid="plant-card" aria-label={name} className="min-w-0">
        <div className="relative">
          <PlantImage photo={photo} plant={plant} size="thumb" className="aspect-[4/5] w-full rounded-lg" />
          {dot}
          <span data-testid="card-age" className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] rounded-pill bg-paper/90 px-2.5 py-1 text-caption font-bold text-leaf-900 backdrop-blur">
            {age}
          </span>
        </div>
        <h2 className="mt-2.5 break-words font-display text-name font-medium text-leaf-900">{name}</h2>
        <p data-testid="card-watered" className="mt-0.5 flex items-start gap-1.5 text-caption text-muted">
          <Droplet size={14} className={`mt-0.5 ${iconClass}`} aria-hidden="true" />
          <span>{watered ? copy.garden.wateredOn(shortDate(watered, today)) : copy.garden.neverWatered}</span>
        </p>
        <p data-testid="card-next" className={`flex items-start gap-1.5 text-caption ${check?.late ? 'font-semibold text-attention' : 'text-muted'}`}>
          <CalendarDays size={14} className={`mt-0.5 ${iconClass}`} aria-hidden="true" />
          <span>
            {!check ? copy.garden.archivedTag
              : check.late ? copy.garden.wasDue(shortDate(check.day, today))
              : copy.garden.nextCheck(relativeDay(check.day, today, words))}
          </span>
        </p>
      </article>
    );
  }

  const scientific = speciesById(plant.speciesId)?.scientific;
  return (
    <article data-testid="plant-card" aria-label={name} className="flex items-center gap-3.5 px-3.5 py-3">
      <PlantImage photo={photo} plant={plant} size="thumb" className="h-[76px] w-[68px] rounded-md" />
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center break-words font-display text-name font-medium text-leaf-900">
          <span className="min-w-0 break-words">{name}</span>{dot}
        </h2>
        {scientific && <p className="break-words text-small italic text-muted">{scientific}</p>}
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-caption text-muted">
          <span data-testid="card-age" className="font-bold text-leaf-800">{age}</span>
          <span data-testid="card-watered" className="inline-flex items-center gap-1">
            <Droplet size={14} className={iconClass} aria-hidden="true" />
            <span className="sr-only">{copy.garden.lastWatered}: </span>
            {watered ? shortDate(watered, today) : copy.garden.notYet}
          </span>
          <span data-testid="card-next" className={`inline-flex items-center gap-1 ${check?.late ? 'font-semibold text-attention' : ''}`}>
            <CalendarDays size={14} className={iconClass} aria-hidden="true" />
            {check && <span className="sr-only">{copy.garden.nextCheckLabel}: </span>}
            {!check ? copy.garden.archivedTag
              : check.late ? copy.garden.dueOn(shortDate(check.day, today))
              : relativeDay(check.day, today, words)}
          </span>
        </p>
      </div>
    </article>
  );
});
