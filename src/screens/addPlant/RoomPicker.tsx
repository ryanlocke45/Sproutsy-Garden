import { copy } from '@/copy';
import { hrefFor } from '@/lib/route';
import type { Category } from '@/lib/types';
import { LABEL } from '@/ui/form';

/** The room the plant goes in, as chips in house order (the last one used is chosen to start with). */
export function RoomPicker({ rooms, value, onChange }: { rooms: Category[]; value: string; onChange: (id: string) => void }) {
  if (rooms.length === 0) {
    return (
      <p className="rounded-sm bg-leaf-50 p-3 text-small text-leaf-800">
        {copy.add.noRooms} <a href={hrefFor('categories')} className="font-semibold underline">{copy.add.openRooms}</a>
      </p>
    );
  }
  return (
    <fieldset>
      <legend className={`${LABEL} font-display text-name font-medium`}>{copy.add.roomLegend}</legend>
      <div className="flex flex-wrap gap-2">
        {rooms.map((c) => (
          <label key={c.id}
            className="relative inline-flex min-h-11 cursor-pointer items-center rounded-pill border-[1.5px] border-leaf-700/25 px-4 text-small font-semibold text-leaf-800 has-[:checked]:border-leaf-700 has-[:checked]:bg-leaf-700 has-[:checked]:text-paper has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-leaf-700">
            <input type="radio" name="plant-room" value={c.id} checked={value === c.id} onChange={() => onChange(c.id)}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-pill opacity-0" />
            <span className="break-words">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
