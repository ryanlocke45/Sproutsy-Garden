import { useEffect, useState } from 'react';
import { copy } from '@/copy';
import { defaultPictureFor, displayName } from '@/data/species';
import { useGarden } from '@/lib/garden';
import { blobGet } from '@/lib/local/db';
import { logKind } from '@/lib/safeLog';

/**
 * The plant just saved, as the phone copy has it: its photo (the thumbnail kept on this phone, so it shows offline) or
 * its default picture, its name and its room. It is what the person sees before My Garden (Task 10) exists.
 */
export function JustAdded({ plantId }: { plantId: string }) {
  const { plants, photosByPlant, categories } = useGarden();
  const plant = plants.find((p) => p.id === plantId);
  const photo = plant?.coverPhotoId ? photosByPlant.get(plantId)?.find((p) => p.id === plant.coverPhotoId) : undefined;
  const thumbPath = photo?.thumbPath ?? null;
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!thumbPath) { setUrl(null); return; }
    let alive = true;
    let made: string | null = null;
    blobGet(thumbPath).then((blob) => {
      if (!alive || !blob) return;
      made = URL.createObjectURL(blob);
      setUrl(made);
    }).catch((e: unknown) => logKind('add plant: read photo', e));
    return () => { alive = false; if (made) URL.revokeObjectURL(made); };
  }, [thumbPath]);

  if (!plant) return null;
  const name = displayName(plant);
  return (
    <div data-testid="just-added" className="flex items-center gap-3 rounded-md bg-paper p-3">
      <img src={url ?? defaultPictureFor(plant)} alt={name} data-testid="just-added-image" data-photo={url ? 'yes' : 'no'}
        className="h-16 w-16 flex-none rounded-md bg-leaf-50 object-cover" />
      <div className="min-w-0">
        <p className="text-caption font-semibold uppercase tracking-wide text-muted">{copy.add.justAdded}</p>
        <p className="break-words font-display text-name font-medium">{name}</p>
        <p className="break-words text-small text-muted">{categories.find((c) => c.id === plant.categoryId)?.name ?? ''}</p>
      </div>
    </div>
  );
}
