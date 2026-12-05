export type Day = string; // 'YYYY-MM-DD', local calendar day
export type Precision = 'day' | 'month' | 'year';

export type Category = { id: string; householdId: string; name: string; isOutdoor: boolean; position: number };

export type Plant = {
  id: string;
  householdId: string;
  categoryId: string;
  speciesId: string | null;
  customSpecies: string | null;
  nickname: string | null;
  acquiredOn: Day;
  acquiredPrecision: Precision;
  waterEveryDays: number;
  snoozedUntil: Day | null;
  notes: string;
  coverPhotoId: string | null;
  archivedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type CareEvent = {
  id: string;
  householdId: string;
  plantId: string;
  kind: 'watered' | 'skipped';
  occurredOn: Day;
  note: string | null;
  createdBy: string;
  createdAt: string;
};

export type PlantPhoto = {
  id: string;
  householdId: string;
  plantId: string;
  path: string;
  thumbPath: string;
  takenAt: string;
  caption: string | null;
  createdBy: string;
  createdAt: string;
};

export type Member = { userId: string; displayName: string; role: 'owner' | 'member'; joinedAt: string };
