import { CalendarDays, Home, Plus, Sprout, User, type LucideIcon } from 'lucide-react';
import { copy } from '@/copy';
import { hrefFor, type Route } from '@/lib/route';

type Item = { route: Route; label: string; icon: LucideIcon; raised?: boolean };

// Stage 1: the centre button is Add. It becomes Identify in stage 4.
const ITEMS: Item[] = [
  { route: 'home', label: copy.nav.home, icon: Home },
  { route: 'garden', label: copy.nav.garden, icon: Sprout },
  { route: 'add', label: copy.nav.add, icon: Plus, raised: true },
  { route: 'calendar', label: copy.nav.calendar, icon: CalendarDays },
  { route: 'profile', label: copy.nav.profile, icon: User },
];

/** Full width at the bottom, items centred in a column; respects the safe areas on every side. */
export function TabBar({ current }: { current: Route }) {
  return (
    <nav
      aria-label={copy.nav.label}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-leaf-700/10 bg-paper/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}
    >
      <div className="mx-auto flex max-w-[720px] items-start justify-around px-1.5 pt-1.5">
        {ITEMS.map(({ route, label, icon: Icon, raised }) => {
          const on = current === route;
          return (
            <a
              key={route}
              href={hrefFor(route)}
              aria-current={on ? 'page' : undefined}
              className={`flex min-h-[50px] min-w-16 flex-col items-center gap-[3px] pt-1 text-tab font-semibold ${on ? 'text-leaf-700' : 'text-muted'} ${raised ? 'relative -top-5 text-leaf-800' : ''}`}
            >
              {raised ? (
                <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-leaf-700 text-paper shadow-[0_8px_18px_-6px_rgba(33,69,50,.55),0_0_0_5px_var(--cream)]">
                  <Icon size={28} strokeWidth={2.2} aria-hidden="true" />
                </span>
              ) : (
                <Icon size={25} strokeWidth={on ? 2.2 : 1.8} aria-hidden="true" />
              )}
              <span>{label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
