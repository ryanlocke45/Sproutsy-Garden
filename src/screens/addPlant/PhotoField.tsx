import { forwardRef, useEffect, useState } from 'react';
import { Camera, RefreshCw, Trash2 } from 'lucide-react';
import { copy } from '@/copy';
import { Button } from '@/ui/Button';
import { CameraCapture } from '@/ui/CameraCapture';

/** The photo step: add one with the camera or from the library (CameraCapture), see it, take it again or remove it. */
export const PhotoField = forwardRef<HTMLButtonElement, { photo: Blob | null; name: string; onChange: (photo: Blob | null) => void }>(
  function PhotoField({ photo, name, onChange }, ref) {
    const [camera, setCamera] = useState(false);
    const [url, setUrl] = useState<string | null>(null);
    useEffect(() => {
      if (!photo) { setUrl(null); return; }
      const u = URL.createObjectURL(photo);
      setUrl(u);
      return () => URL.revokeObjectURL(u);
    }, [photo]);

    return (
      <section aria-labelledby="photo-heading" className="space-y-2">
        <h2 id="photo-heading" className="font-display text-name font-medium">{copy.add.photoHeading}</h2>
        {url ? (
          <div className="flex items-center gap-3">
            {/* A square thumbnail, cropped to fill (never stretched); the whole photo is kept, made upright and resized when saved. */}
            <img src={url} alt={copy.add.photoAlt(name)} data-testid="photo-preview" className="h-28 w-28 flex-none rounded-md bg-leaf-50 object-cover" />
            <div className="flex flex-col gap-1">
              <Button ref={ref} variant="soft" icon={<RefreshCw size={18} aria-hidden="true" />} onClick={() => setCamera(true)}>{copy.add.retake}</Button>
              <Button variant="text" icon={<Trash2 size={18} aria-hidden="true" />} onClick={() => onChange(null)}>{copy.add.removePhoto}</Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-small text-muted">{copy.add.photoHint}</p>
            <Button ref={ref} variant="soft" icon={<Camera size={18} aria-hidden="true" />} onClick={() => setCamera(true)}>{copy.add.addPhoto}</Button>
          </>
        )}
        {camera && <CameraCapture onPhoto={(blob) => { setCamera(false); onChange(blob); }} onCancel={() => setCamera(false)} />}
      </section>
    );
  },
);
