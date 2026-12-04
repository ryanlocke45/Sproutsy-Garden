import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import { Flashlight, FlashlightOff, ImageUp, X } from 'lucide-react';
import { copy } from '@/copy';
import { cameraProblem, hasTorchSoon, setTorch, type CameraProblem } from '@/lib/camera';
import { logKind } from '@/lib/safeLog';

const ROUND = 'grid h-12 w-12 flex-none place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25';

/**
 * A full-screen live camera (the back camera) with a shutter, a flash switch when the camera has one, and "Choose from
 * library". When the camera is refused or missing it says so, and the library still works. The camera is stopped when
 * this closes and while the app is in the background (and started again when it comes back). Used by Add plant, and
 * later by adding photos (Task 11) and scanning (stage 4). `onPhoto` gets the photo as taken or chosen: it is made
 * upright and resized when it is saved (preparePhoto).
 */
export function CameraCapture({ onPhoto, onCancel }: { onPhoto(blob: Blob): void; onCancel(): void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const library = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const attempt = useRef(0); // a newer start, a stop or closing makes an older start give up its camera
  const [state, setState] = useState<'starting' | 'live' | CameraProblem>('starting');
  const [flash, setFlash] = useState<{ available: boolean; on: boolean }>({ available: false, on: false });
  const [busy, setBusy] = useState(false);
  const [captureFailed, setCaptureFailed] = useState(false);

  const stop = useCallback(() => {
    attempt.current++;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setFlash({ available: false, on: false });
  }, []);

  const start = useCallback(async () => {
    stop();
    const mine = attempt.current;
    setState('starting');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no camera'), { name: 'NotFoundError' });
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (mine !== attempt.current) { s.getTracks().forEach((t) => t.stop()); return; } // closed or stopped meanwhile
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play().catch(() => undefined); // autoplay (muted, inline) also starts it
      }
      setState('live');
      const track = s.getVideoTracks()[0] ?? null;
      void hasTorchSoon(track, () => stream.current === s).then((ok) => { if (stream.current === s) setFlash({ available: ok, on: false }); });
    } catch (err) {
      if (mine !== attempt.current) return;
      logKind('camera: start', err);
      setState(cameraProblem(err));
    }
  }, [stop]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    void start();
    // In the background the camera is let go (the phone shows it in use otherwise), and taken again on return.
    const onVisibility = () => { if (document.visibilityState === 'hidden') stop(); else void start(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
      previous?.focus?.();
    };
  }, [start, stop]);

  // Escape closes it. Tab and Shift+Tab go round the dialog's own buttons and never reach the page behind (aria-modal).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onCancel(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const stops = Array.from(panel.current.querySelectorAll<HTMLElement>('button:not([disabled])'));
      const at = stops.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      if (stops.length === 0) { panel.current.focus(); return; }
      const next = at === -1 ? (e.shiftKey ? stops.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length;
      stops[next].focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const shoot = async () => {
    const v = video.current;
    if (!v || busy || state !== 'live' || v.videoWidth === 0) return;
    setBusy(true);
    setCaptureFailed(false);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      const ctx = canvas.getContext('2d');
      // Without a drawing surface the frame would be a blank JPEG: refuse it instead.
      if (!ctx) throw Object.assign(new Error('no 2d context'), { name: 'CanvasUnavailable' });
      ctx.drawImage(v, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
      if (!blob) throw Object.assign(new Error('no JPEG'), { name: 'EncodeFailed' });
      onPhoto(blob);
    } catch (err) {
      logKind('camera: capture', err);
      setCaptureFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const toggleFlash = async () => {
    const track = stream.current?.getVideoTracks()[0];
    if (!track) return;
    const result = await setTorch(track, !flash.on);
    setFlash(result === null ? { available: false, on: false } : { available: true, on: result });
  };

  const chose = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // the same file can be chosen again later
    if (file) onPhoto(file);
  };

  const problem = state === 'denied' || state === 'none' || state === 'failed' ? copy.camera[state] : null;

  // Rendered at the end of the page, so no parent's spacing, transform or form can shift it or catch its keys.
  return createPortal(
    <div ref={panel} role="dialog" aria-modal="true" aria-label={copy.camera.label} tabIndex={-1} data-testid="camera"
      className="fixed inset-0 z-[60] flex flex-col bg-black text-white outline-none landscape:flex-row"
      style={{ padding: 'env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)' }}>
      <div className="flex items-center justify-between p-3 landscape:flex-col landscape:justify-start landscape:gap-3">
        <button type="button" onClick={onCancel} aria-label={copy.camera.close} className={ROUND}><X size={22} aria-hidden="true" /></button>
        {flash.available && (
          <button type="button" onClick={() => void toggleFlash()} aria-pressed={flash.on} aria-label={flash.on ? copy.camera.flashOff : copy.camera.flashOn}
            className={flash.on ? 'grid h-12 w-12 place-items-center rounded-full bg-amber-300 text-black' : ROUND}>
            {flash.on ? <Flashlight size={22} aria-hidden="true" /> : <FlashlightOff size={22} aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className="relative min-h-0 min-w-0 flex-1">
        {/* The whole frame is shown (never cropped or stretched): what is seen is what is saved. */}
        <video ref={video} data-testid="camera-view" playsInline muted autoPlay aria-hidden="true"
          className={`h-full w-full object-contain ${state === 'live' ? '' : 'invisible'}`} />
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center ${state === 'live' ? 'pointer-events-none' : ''}`}>
          <p role="status" className={state === 'starting' ? 'text-small text-white/80' : 'sr-only'}>{state === 'starting' ? copy.camera.starting : ''}</p>
          {problem && <p role="alert" className="max-w-sm text-body">{problem}</p>}
          {problem && (
            <button type="button" onClick={() => library.current?.click()}
              className="inline-flex h-12 items-center gap-2 rounded-pill bg-white px-5 text-small font-semibold text-black">
              <ImageUp size={20} aria-hidden="true" />{copy.camera.library}
            </button>
          )}
          {captureFailed && <p role="alert" className="text-small">{copy.camera.captureFailed}</p>}
        </div>
      </div>
      {!problem && (
        <div className="flex items-center justify-between px-6 pb-5 pt-3 landscape:flex-col-reverse landscape:justify-center landscape:gap-6 landscape:px-4 landscape:py-4">
          <button type="button" onClick={() => library.current?.click()} aria-label={copy.camera.library} className={ROUND}>
            <ImageUp size={22} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => void shoot()} disabled={busy || state !== 'live'} aria-label={copy.camera.shutter}
            className="grid h-[72px] w-[72px] flex-none place-items-center rounded-full border-4 border-white disabled:opacity-40">
            <span className="h-[56px] w-[56px] rounded-full bg-white" />
          </button>
          <span className="h-12 w-12 flex-none" aria-hidden="true" />
        </div>
      )}
      <input ref={library} type="file" accept="image/*" onChange={chose} className="hidden" tabIndex={-1} aria-hidden="true" />
    </div>,
    document.body,
  );
}
