import { Sprout } from 'lucide-react';
import type { Plant } from '@/lib/types';

/** A plant's thumbnail: the photo when there is one, otherwise a plain placeholder (Task 10 adds default pictures). */
export function PlantImage({ photo, plant, size }: {
  photo: string | null | undefined;
  plant: Pick<Plant, 'nickname' | 'customSpecies'>;
  size: number;
}) {
  const name = plant.nickname ?? plant.customSpecies ?? '';
  const box = { width: size, height: size };
  if (photo) {
    return <img src={photo} alt={name} loading="lazy" decoding="async" style={box} className="flex-none rounded-md object-cover" />;
  }
  return (
    <div style={box} role="img" aria-label={name} className="grid flex-none place-items-center rounded-md bg-leaf-100 text-leaf-600">
      <Sprout size={Math.round(size * 0.45)} aria-hidden="true" />
    </div>
  );
}
