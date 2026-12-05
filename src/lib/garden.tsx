import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from './auth';
import { localAll } from './local/db';
import { GARDEN_CHANGED, drainOutbox } from './local/sync';
import { OUTBOX_CHANGED } from './local/outbox';
import { realRemote } from './supabase';
import { today as todayOf } from './dates';
import { logKind } from './safeLog';
import { compareCategories, createGardenActions, type GardenActions } from './gardenActions';
import type { CareEvent, Category, Day, Member, Plant, PlantPhoto } from './types';

export type Garden = {
  categories: Category[];
  plants: Plant[];
  eventsByPlant: Map<string, CareEvent[]>;
  photosByPlant: Map<string, PlantPhoto[]>;
  members: Member[];
  today: Day;
  /** False until the phone copy has been read for this household (so an empty list isn't shown as an empty garden). */
  loaded: boolean;
  /** The first read of the phone copy for this household failed (nothing to show yet); `retryRead` tries again. */
  readFailed: boolean;
  retryRead: () => void;
  actions: GardenActions;
};

const EMPTY = { categories: [] as Category[], plants: [] as Plant[], events: [] as CareEvent[], photos: [] as PlantPhoto[], members: [] as Member[] };

function groupBy<T extends { plantId: string }>(rows: T[]): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const list = out.get(r.plantId);
    if (list) list.push(r); else out.set(r.plantId, [r]);
  }
  return out;
}

const GardenContext = createContext<Garden | null>(null);

/** The current local day. Updates at local midnight and when the app is brought back. */
function useToday(): Day {
  const [day, setDay] = useState<Day>(() => todayOf());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => setDay((d) => { const t = todayOf(); return t === d ? d : t; });
    const arm = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      timer = setTimeout(() => { refresh(); arm(); }, Math.max(1000, next.getTime() - now.getTime()));
    };
    const onResume = () => { if (document.visibilityState === 'visible') { refresh(); clearTimeout(timer); arm(); } };
    arm();
    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('focus', onResume);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onResume); window.removeEventListener('focus', onResume); };
  }, []);
  return day;
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const { householdId, user } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState(EMPTY);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const today = useToday();
  // Offline, the send waits for the phone to come back online (sync listens for that).
  const actions = useMemo(() => createGardenActions(householdId, async () => {
    if (navigator.onLine !== false) await drainOutbox(realRemote);
  }, { userId }), [householdId, userId]);

  useEffect(() => {
    if (!householdId) { setData(EMPTY); return; }
    let alive = true;
    let latest = 0;
    const read = () => {
      const mine = ++latest;
      localAll(householdId).then((snap) => {
        if (!alive || mine !== latest) return;
        setData({ categories: snap.categories, plants: snap.plants, events: snap.events, photos: snap.photos, members: snap.members });
        setLoadedFor(householdId);
        setFailedFor(null);
      }).catch((e: unknown) => {
        logKind('garden: read local copy', e);
        if (alive && mine === latest) setFailedFor(householdId); // shown only while nothing has been read (a later failure keeps what is shown)
      });
    };
    read();
    window.addEventListener(GARDEN_CHANGED, read);
    window.addEventListener(OUTBOX_CHANGED, read);
    return () => { alive = false; window.removeEventListener(GARDEN_CHANGED, read); window.removeEventListener(OUTBOX_CHANGED, read); };
  }, [householdId, attempt]);

  const retryRead = useCallback(() => { setFailedFor(null); setAttempt((n) => n + 1); }, []);
  const loaded = householdId !== null && loadedFor === householdId;

  const value = useMemo<Garden>(() => ({
    categories: [...data.categories].sort(compareCategories),
    plants: data.plants,
    eventsByPlant: groupBy(data.events),
    photosByPlant: groupBy(data.photos),
    members: data.members,
    today,
    loaded,
    readFailed: !loaded && householdId !== null && failedFor === householdId,
    retryRead,
    actions,
  }), [data, today, actions, householdId, loaded, failedFor, retryRead]);

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden(): Garden {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGarden must be used inside GardenProvider');
  return ctx;
}
