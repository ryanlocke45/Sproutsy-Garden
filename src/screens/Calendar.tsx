import { useMemo } from 'react';
import { CalendarDays } from 'lucide-react';
import { copy } from '@/copy';
import { displayName } from '@/data/species';
import { useGarden } from '@/lib/garden';
import { coverPhoto } from '@/lib/gardenView';
import { addDays } from '@/lib/dates';
import { upcomingChecks } from '@/lib/upcoming';
import type { Day } from '@/lib/types';
import { Card } from '@/ui/Card';
import { EmptyState } from '@/ui/EmptyState';
import { PlantImage } from '@/ui/PlantImage';

function heading(day: Day, today: Day): string {
  if (day === today) return copy.calendar.today;
  if (day === addDays(today, 1)) return copy.calendar.tomorrow;
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

export default function Calendar() {
  const { plants, categories, eventsByPlant, photosByPlant, today } = useGarden();
  const days = useMemo(() => upcomingChecks(plants, eventsByPlant, today, 14), [plants, eventsByPlant, today]);
  const byId = useMemo(() => new Map(plants.map((p) => [p.id, p])), [plants]);
  const roomOf = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  return (
    <section className="pt-4">
      <h1 className="font-display text-title font-medium text-leaf-900">{copy.calendar.title}</h1>
      <p className="mb-2 text-small text-muted">{copy.calendar.subtitle}</p>
      {days.length === 0 && <EmptyState icon={<CalendarDays size={28} />} title={copy.calendar.empty} />}
      {days.map(({ day, plantIds, lateIds }) => (
        <div key={day} className="mt-5">
          <h2 className="mb-2 font-display text-heading font-medium">
            {heading(day, today)} <span className="ml-1 font-sans text-caption font-bold text-leaf-800">{plantIds.length === 1 ? copy.calendar.plantsOne : copy.calendar.plantsMany(plantIds.length)}</span>
          </h2>
          <Card className="divide-y divide-leaf-700/10">
            {plantIds.map((id) => {
              const p = byId.get(id);
              if (!p) return null;
              return (
                <div key={id} className="flex items-center gap-3.5 p-3.5">
                  <PlantImage photo={coverPhoto(p, photosByPlant.get(p.id))} plant={p} size="thumb" className="h-[52px] w-[52px] rounded-md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-name font-medium">{displayName(p)}</p>
                    <p className="truncate text-small text-muted">{roomOf.get(p.categoryId) ?? ''}</p>
                  </div>
                  {lateIds.includes(id) && <span className="text-small font-semibold text-attention">{copy.calendar.late}</span>}
                </div>
              );
            })}
          </Card>
        </div>
      ))}
    </section>
  );
}
