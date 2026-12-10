import type { Page } from "./types.ts";

// The API caps limit at App:MaxPageSize, which is 100 by default.
export const PAGE_SIZE = 100;

// Calls fetchPage until every item counted in `total` has been read. The
// default page is 25 items, so reading only the first page would drop tasks.
export async function collectPages<T>(
  fetchPage: (limit: number, offset: number) => Promise<Page<T>>,
): Promise<T[]> {
  const items: T[] = [];
  let offset = 0;

  for (;;) {
    const page = await fetchPage(PAGE_SIZE, offset);
    items.push(...page.items);
    offset += page.items.length;

    if (page.items.length === 0 || offset >= page.total) {
      return items;
    }
  }
}
