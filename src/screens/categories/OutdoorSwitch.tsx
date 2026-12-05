import { copy } from '@/copy';

/** An on/off switch with a fixed name ("Outdoor room"); on means outdoor. */
export function OutdoorSwitch({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-3 rounded-pill pr-2 text-small font-semibold text-leaf-900">
      <span aria-hidden="true" className={`relative h-7 w-12 flex-none rounded-pill transition-colors ${checked ? 'bg-leaf-700' : 'bg-leaf-200'}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
      </span>
      {copy.categories.outdoorSwitch}
    </button>
  );
}
