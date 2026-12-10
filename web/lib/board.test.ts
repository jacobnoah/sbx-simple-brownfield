import assert from "node:assert/strict";
import { test } from "node:test";

import { dueLabel, groupByStatus, utcToday } from "./board.ts";
import type { TaskItem, TaskState } from "./types.ts";

function task(id: string, status: TaskState): TaskItem {
  return {
    id,
    title: id,
    notes: null,
    listId: "inbox",
    status,
    priority: "normal",
    dueOn: null,
    createdAt: "2026-12-10T00:00:00Z",
    updatedAt: "2026-12-10T00:00:00Z",
    completedAt: null,
  };
}

test("groupByStatus returns the five columns in board order", () => {
  const columns = groupByStatus([]);

  assert.deepEqual(
    columns.map((c) => c.status),
    ["todo", "inProgress", "blocked", "done", "cancelled"],
  );
  assert.ok(columns.every((c) => c.tasks.length === 0));
});

test("groupByStatus puts each task in its status column and keeps API order", () => {
  const columns = groupByStatus([
    task("a", "todo"),
    task("b", "done"),
    task("c", "todo"),
    task("d", "inProgress"),
    task("e", "cancelled"),
  ]);
  const ids = Object.fromEntries(columns.map((c) => [c.status, c.tasks.map((t) => t.id)]));

  assert.deepEqual(ids, {
    todo: ["a", "c"],
    inProgress: ["d"],
    blocked: [],
    done: ["b"],
    cancelled: ["e"],
  });
});

const today = "2026-12-10";

test("dueLabel says no due date when dueOn is null", () => {
  assert.deepEqual(dueLabel(null, "todo", today), { text: "No due date", tone: "none" });
});

test("dueLabel flags open tasks due today or overdue", () => {
  assert.deepEqual(dueLabel("2026-12-10", "inProgress", today), { text: "Due today", tone: "today" });
  assert.deepEqual(dueLabel("2026-12-01", "blocked", today), {
    text: "Overdue · Dec 1",
    tone: "overdue",
  });
  assert.deepEqual(dueLabel("2026-12-13", "todo", today), { text: "Due Dec 13", tone: "plain" });
});

test("dueLabel shows the plain date for done and cancelled tasks", () => {
  assert.deepEqual(dueLabel("2026-12-01", "done", today), { text: "Due Dec 1", tone: "plain" });
  assert.deepEqual(dueLabel("2026-12-10", "cancelled", today), { text: "Due Dec 10", tone: "plain" });
});

test("utcToday uses the UTC calendar date", () => {
  assert.equal(utcToday(new Date("2026-12-10T23:30:00-05:00")), "2026-12-11");
});
