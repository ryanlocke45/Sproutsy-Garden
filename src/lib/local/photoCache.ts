import { logKind } from '../safeLog';
import { blobGet, blobPut, wipeGeneration } from './db';
import type { Remote } from './sync';

// Stored photos for the screens (architecture: "Photos"): read from the phone's photo_blobs first (a photo saved on
// this phone is there from the start, so it shows offline), else fetched once from storage and kept on the phone.

const inFlight = new Map<string, Promise<Blob | null>>();

/** The photo at `path`, or null when it is neither on the phone nor reachable now (offline, missing, refused). */
export function cachedPhoto(path: string, remote: Pick<Remote, 'download'>): Promise<Blob | null> {
  const running = inFlight.get(path);
  if (running) return running; // two cards (or a remount) asking at once share one read and one fetch
  const job = load(path, remote).finally(() => inFlight.delete(path));
  inFlight.set(path, job);
  return job;
}

async function load(path: string, remote: Pick<Remote, 'download'>): Promise<Blob | null> {
  try {
    const kept = await blobGet(path);
    if (kept) return kept;
  } catch (e) {
    logKind('photo: read phone copy', e); // still worth trying the server
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  const generation = wipeGeneration(); // a wipe while fetching means this photo belongs to a garden that's gone
  const blob = await remote.download(path);
  if (!blob) return null;
  try {
    await blobPut(path, blob, generation);
  } catch (e) {
    logKind('photo: keep on phone', e); // shown anyway; fetched again next time
  }
  return blob;
}
