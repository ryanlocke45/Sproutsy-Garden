import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from './auth';
import { localAll } from './local/db';
import { GARDEN_CHANGED } from './local/sync';
import { OUTBOX_CHANGED } from './local/outbox';
import { today as todayOf } from './dates';
import { logKind } from './safeLog';
import { copy } from '@/copy';
import type { CareEvent, Category, Day, Member, Plant, PlantPhoto, Precision } from './types';

export type NewPlantInput = {
  speciesId: string | null;
  customSpecies: string | null;
  nickname?: string;
  categoryId: string;
  photo?: File;
  acquiredOn?: Day;
  acquiredPrecision?: Precision;
  lastWateredOn?: Day;
  waterEveryDays?: number;
  notes?: string;
};

export type PlantPatch = Partial<Pick<Plant,
  'nickname' | 'categoryId' | 'speciesId' | 'customSpecies' | 'acquiredOn' | 'acquiredPrecision' | 'waterEveryDays' | 'notes' | 'coverPhotoId'>>;

/** Each action writes locally, enqueues and triggers a drain. Tasks 8, 9, 11 and 12 implement the ones their screens need. */
export interface GardenActions {
  addPlant(input: NewPlantInput): Promise<string>;
  /** Returns the photo id; sets coverPhotoId when the plant had none. */
  addPhoto(plantId: string, file: Blob): Promise<string>;
  updatePlant(id: string, patch: PlantPatch): Promise<void>;
  setArchived(id: string, archived: boolean): Promise<void>;
  deletePlant(id: string): Promise<void>;
  /** Also clears snoozedUntil. */
  water(plantIds: string[], on: Day, note?: string): Promise<void>;
  /** Also clears snoozedUntil. */
  skip(plantId: string, on: Day): Promise<void>;
  snooze(plantId: string, on: Day): Promise<void>;
  addCategory(name: string, isOutdoor: boolean): Promise<string>;
  updateCategory(id: string, patch: Partial<Pick<Category, 'name' | 'isOutdoor'>>): Promise<void>;
  reorderCategories(idsInOrder: string[]): Promise<void>;
  deleteCategory(id: string, moveTo: string): Promise<void>;
}

const notImplemented = (): never => { throw new Error(copy.common.notImplemented); };

export const stubActions: GardenActions = {
  addPlant: notImplemented, addPhoto: notImplemented, updatePlant: notImplemented, setArchived: notImplemented,
  deletePlant: notImplemented, water: notImplemented, skip: notImplemented, snooze: notImplemented,
  addCategory: notImplemented, updateCategory: notImplemented, reorderCategories: notImplemented, deleteCategory: notImplemented,
};

export type Garden = {
  categories: Category[];
  plants: Plant[];
  eventsByPlant: Map<string, CareEvent[]>;
  photosByPlant: Map<string, PlantPhoto[]>;
  members: Member[];
  today: Day;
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
  const { householdId } = useAuth();
  const [data, setData] = useState(EMPTY);
  const today = useToday();

  useEffect(() => {
    if (!householdId) { setData(EMPTY); return; }
    let alive = true;
    let latest = 0;
    const read = () => {
      const mine = ++latest;
      localAll(householdId).then((snap) => {
        if (alive && mine === latest) setData({ categories: snap.categories, plants: snap.plants, events: snap.events, photos: snap.photos, members: snap.members });
      }).catch((e: unknown) => logKind('garden: read local copy', e));
    };
    read();
    window.addEventListener(GARDEN_CHANGED, read);
    window.addEventListener(OUTBOX_CHANGED, read);
    return () => { alive = false; window.removeEventListener(GARDEN_CHANGED, read); window.removeEventListener(OUTBOX_CHANGED, read); };
  }, [householdId]);

  const value = useMemo<Garden>(() => ({
    categories: [...data.categories].sort((a, b) => a.position - b.position),
    plants: data.plants,
    eventsByPlant: groupBy(data.events),
    photosByPlant: groupBy(data.photos),
    members: data.members,
    today,
    actions: stubActions,
  }), [data, today]);

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden(): Garden {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGarden must be used inside GardenProvider');
  return ctx;
}
