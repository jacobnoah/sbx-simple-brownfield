import type { TaskPriority, TaskState } from "./api";

export const STATUS_LABELS: Record<TaskState, string> = {
  todo: "To do",
  inProgress: "In progress",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export type DueKind = "none" | "over" | "today" | "later" | "done";

const DAY_MS = 86_400_000;

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}

/** Whole days from today (local) to an ISO yyyy-MM-dd date. Negative means past. */
function daysFromToday(dueOn: string, now: Date): number {
  const [y, m, d] = dueOn.split("-").map(Number);
  const due = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / DAY_MS);
}

export function dueLabel(
  dueOn: string | null,
  status: TaskState,
  now: Date = new Date(),
): { label: string; kind: DueKind } {
  if (!dueOn) {
    return { label: "No due date", kind: "none" };
  }
  const days = daysFromToday(dueOn, now);
  if (status === "done" || status === "cancelled") {
    return {
      label: days < 0 ? `Was due ${plural(-days, "day")} ago` : `Was due ${dueOn}`,
      kind: "done",
    };
  }
  if (days < 0) {
    return { label: `Overdue ${plural(-days, "day")}`, kind: "over" };
  }
  if (days === 0) {
    return { label: "Due today", kind: "today" };
  }
  return { label: `Due in ${plural(days, "day")}`, kind: "later" };
}
