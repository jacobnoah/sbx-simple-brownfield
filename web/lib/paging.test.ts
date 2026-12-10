import assert from "node:assert/strict";
import { test } from "node:test";

import { PAGE_SIZE, collectPages } from "./paging.ts";
import type { Page } from "./types.ts";

function pager(total: number, maxLimit = PAGE_SIZE) {
  const calls: [number, number][] = [];
  const all = Array.from({ length: total }, (_, i) => i);

  const fetchPage = async (limit: number, offset: number): Promise<Page<number>> => {
    calls.push([limit, offset]);
    const applied = Math.min(limit, maxLimit);
    return { items: all.slice(offset, offset + applied), total, limit: applied, offset };
  };

  return { calls, fetchPage };
}

test("collectPages reads one page when total fits", async () => {
  const { calls, fetchPage } = pager(20);

  const items = await collectPages(fetchPage);

  assert.equal(items.length, 20);
  assert.deepEqual(calls, [[100, 0]]);
});

test("collectPages follows total across pages", async () => {
  const { calls, fetchPage } = pager(230);

  const items = await collectPages(fetchPage);

  assert.equal(items.length, 230);
  assert.deepEqual(items.slice(-1), [229]);
  assert.deepEqual(calls, [
    [100, 0],
    [100, 100],
    [100, 200],
  ]);
});

test("collectPages advances by the items returned when the server caps limit", async () => {
  const { calls, fetchPage } = pager(60, 25);

  const items = await collectPages(fetchPage);

  assert.equal(items.length, 60);
  assert.deepEqual(
    calls.map(([, offset]) => offset),
    [0, 25, 50],
  );
});

test("collectPages stops on an empty page even if total is larger", async () => {
  const items = await collectPages(async () => ({ items: [], total: 5, limit: 100, offset: 0 }));

  assert.deepEqual(items, []);
});
