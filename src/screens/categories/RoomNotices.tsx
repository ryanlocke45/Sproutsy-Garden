import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { copy } from '@/copy';
import { useAuth } from '@/lib/auth';
import { ROOM_NOTICES_CHANGED, dismissRoomNotice, roomNotices, type RoomNotice } from '@/lib/local/notices';
import { logKind } from '@/lib/safeLog';

/**
 * At the top of every screen: what happened to a room delete sent from this phone that didn't go as chosen (the room
 * picked for the plants was deleted on another phone, and so on), until the person closes it. The live region is
 * always there and holds only text, so a notice that arrives later (after a sync) is read out; the close buttons sit
 * outside it.
 */
export function RoomNotices() {
  const { householdId } = useAuth();
  const [notices, setNotices] = useState<RoomNotice[]>([]);
  useEffect(() => {
    if (!householdId) { setNotices([]); return; }
    let alive = true;
    const read = () => { roomNotices(householdId).then((n) => { if (alive) setNotices(n); }).catch((e: unknown) => logKind('rooms: read notices', e)); };
    read();
    window.addEventListener(ROOM_NOTICES_CHANGED, read);
    return () => { alive = false; window.removeEventListener(ROOM_NOTICES_CHANGED, read); };
  }, [householdId]);

  const close = (id: string) => { dismissRoomNotice(id).catch((e: unknown) => logKind('rooms: close notice', e)); };

  return (
    <div data-testid="room-notices">
      <p role="status" className="sr-only">{notices.map((n) => copy.categories.notice(n)).join(' ')}</p>
      {notices.map((n) => (
        <div key={n.id} className="mt-3 flex items-start gap-3 rounded-md bg-leaf-50 px-4 py-2.5 text-leaf-800">
          <p aria-hidden="true" data-testid="room-notice-text" className="flex-1 pt-2.5 text-small">{copy.categories.notice(n)}</p>
          <button type="button" onClick={() => close(n.id)} aria-label={copy.categories.dismissNotice} className="grid h-11 w-11 flex-none place-items-center rounded-full">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
