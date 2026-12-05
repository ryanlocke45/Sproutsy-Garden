export const PAGE_SIZE = 1000; // the API's default row cap

type Page = { data: unknown[] | null; error: unknown };

/** Reads every page until a short one comes back. Any error fails the whole read (never a partial result). */
export async function fetchAllPages(fetchPage: (from: number, to: number) => PromiseLike<Page>): Promise<unknown[]> {
  const all: unknown[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error || !data) throw new Error('snapshot_failed');
    all.push(...data);
    if (data.length < PAGE_SIZE) return all;
  }
}
