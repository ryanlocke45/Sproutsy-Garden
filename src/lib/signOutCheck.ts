/** How many changes are still unsent, or 'unknown' when they couldn't be counted (then the person is asked all the same). */
export async function unsentBeforeSignOut(count: () => Promise<number>): Promise<number | 'unknown'> {
  try { return await count(); } catch { return 'unknown'; }
}
