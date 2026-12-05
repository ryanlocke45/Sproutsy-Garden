// The room chosen for the last plant added on this device, per household, so the next one starts there (spec §5.6).
// Only a room id is kept (no names); a room that no longer exists is simply not used.
const key = (householdId: string) => `plant_last_room_${householdId}`;

export function lastRoom(householdId: string | null): string | null {
  if (!householdId) return null;
  try { return localStorage.getItem(key(householdId)); } catch { return null; }
}

export function rememberRoom(householdId: string | null, roomId: string): void {
  if (!householdId) return;
  try { localStorage.setItem(key(householdId), roomId); } catch { /* storage unavailable: the first room is chosen next time */ }
}
