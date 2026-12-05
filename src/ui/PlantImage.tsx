import { useEffect, useRef, useState } from 'react';
import { Leaf } from 'lucide-react';
import { defaultPictureFor, displayName } from '@/data/species';
import { cachedPhoto } from '@/lib/local/photoCache';
import { logKind } from '@/lib/safeLog';
import { realRemote } from '@/lib/supabase';
import { useOnline } from '@/lib/useOnline';
import type { Plant, PlantPhoto } from '@/lib/types';

// How close to the screen an image must come before its photo is read or fetched: about a screen ahead on a phone.
const NEAR_SCREEN = '400px 0px';

// One observer for every plant image on the page (a garden can show 500).
let observer: IntersectionObserver | null = null;
const waiting = new Map<Element, () => void>();

/** Calls `near` once, when `el` comes near the screen. Returns a function that stops watching. */
function whenNearScreen(el: Element, near: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') { near(); return () => undefined; }
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const callback = waiting.get(entry.target);
      if (!callback) continue;
      waiting.delete(entry.target);
      observer?.unobserve(entry.target);
      callback();
    }
  }, { rootMargin: NEAR_SCREEN });
  waiting.set(el, near);
  observer.observe(el);
  return () => { if (waiting.delete(el)) observer?.unobserve(el); };
}

/**
 * A plant's picture. With no photo, its default picture (R6), never a blank. With a photo, the 480 px thumbnail or the
 * full photo: read from the phone, else fetched once and kept on the phone, and only when the image comes near the
 * screen. Until then (or while offline when it isn't on the phone yet) a soft leaf placeholder; it loads when the
 * phone is back online. Always cropped to fill its box (`object-cover`), never stretched.
 */
export function PlantImage({ photo, plant, size, className = '' }: {
  photo: PlantPhoto | null | undefined;
  plant: Pick<Plant, 'nickname' | 'customSpecies' | 'speciesId'>;
  size: 'thumb' | 'full';
  className?: string;
}) {
  const name = displayName(plant);
  const path = photo ? (size === 'thumb' ? photo.thumbPath : photo.path) : null;
  const online = useOnline();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [shown, setShown] = useState<{ path: string; url: string } | null>(null);
  const url = shown && shown.path === path ? shown.url : null;

  useEffect(() => {
    const el = ref.current;
    if (!path || near || !el) return;
    return whenNearScreen(el, () => setNear(true));
  }, [path, near]);

  useEffect(() => {
    if (!path || !near || url) return;
    let alive = true;
    cachedPhoto(path, realRemote).then((blob) => {
      if (alive && blob) setShown({ path, url: URL.createObjectURL(blob) });
    }).catch((e: unknown) => logKind('photo: load', e));
    return () => { alive = false; };
  }, [path, near, url, online]); // `online`: one that couldn't be fetched is tried again when the phone is back online

  // The object URL lives as long as it is shown.
  useEffect(() => () => { if (shown) URL.revokeObjectURL(shown.url); }, [shown]);

  const box = `flex-none object-cover ${className}`;
  if (!photo) {
    return <img src={defaultPictureFor(plant)} alt={name} loading="lazy" decoding="async" data-testid="plant-image" data-photo="default" className={`bg-leaf-50 ${box}`} />;
  }
  if (url) {
    return <img src={url} alt={name} loading="lazy" decoding="async" data-testid="plant-image" data-photo="yes" className={`bg-leaf-50 ${box}`} />;
  }
  return (
    <div ref={ref} role="img" aria-label={name} data-testid="plant-image" data-photo="pending" className={`grid place-items-center bg-leaf-50 text-leaf-300 ${box}`}>
      <Leaf size={28} strokeWidth={1.6} aria-hidden="true" />
    </div>
  );
}
