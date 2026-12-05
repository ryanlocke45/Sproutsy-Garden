// The in-app camera's rules (R11: as SpendFolio's camera behaves, written for this app): which problem to show when the
// camera won't start, and the flash ("torch"), which many phones only report a moment after the camera starts.

export type CameraProblem = 'denied' | 'none' | 'failed';

/** What to tell the person when the camera won't start, from the error's name. */
export function cameraProblem(err: unknown): CameraProblem {
  const name = typeof err === 'object' && err !== null && 'name' in err ? String((err as { name: unknown }).name) : '';
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') return 'denied';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'none';
  return 'failed';
}

// The torch is not in TypeScript's DOM types yet.
type WithTorch = { torch?: boolean };

/** Whether the live camera track can turn its flash on. */
export function hasTorch(track: MediaStreamTrack | null): boolean {
  if (!track || track.readyState !== 'live' || typeof track.getCapabilities !== 'function') return false;
  return (track.getCapabilities() as MediaTrackCapabilities & WithTorch).torch === true;
}

/** Asks again for about 3 s: phones often report the flash only after the camera has run for a moment. */
export async function hasTorchSoon(track: MediaStreamTrack | null, stillWanted: () => boolean): Promise<boolean> {
  for (let i = 0; i < 12 && stillWanted(); i++) {
    if (hasTorch(track)) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

/**
 * Turns the flash on or off. Resolves the state the camera reports afterwards (a camera can accept the request without
 * switching), or null when it refused or doesn't say: the flash is then not really usable here.
 */
export async function setTorch(track: MediaStreamTrack, on: boolean): Promise<boolean | null> {
  try {
    await track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
  } catch {
    return null;
  }
  const settings = track.getSettings() as MediaTrackSettings & WithTorch;
  return typeof settings.torch === 'boolean' ? settings.torch : null;
}
