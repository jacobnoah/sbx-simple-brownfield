import type { TaskItem, TaskPriority, TaskState } from "./types.ts";

export interface ColumnDef {
  status: TaskState;
  label: string;
}

export const COLUMNS: ColumnDef[] = [
  { status: "todo", label: "Todo" },
  { status: "inProgress", label: "In progress" },
  { status: "blocked", label: "Blocked" },
  { status: "done", label: "Done" },
  { status: "cancelled", label: "Cancelled" },
];

export const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export interface Column extends ColumnDef {
  tasks: TaskItem[];
}

// Groups tasks into the five status columns. Tasks keep the order they came
// in, which is the API's order by id.
export function groupByStatus(tasks: TaskItem[]): Column[] {
  return COLUMNS.map((column) => ({
    ...column,
    tasks: tasks.filter((task) => task.status === column.status),
  }));
}

export function priorityLabel(priority: TaskPriority): string {
  return PRIORITIES.find((p) => p.value === priority)?.label ?? priority;
}

export type DueTone = "none" | "plain" | "today" | "overdue";

export interface DueLabel {
  text: string;
  tone: DueTone;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shortDate(isoDate: string): string {
  const [, month, day] = isoDate.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function isOpen(status: TaskState): boolean {
  return status === "todo" || status === "inProgress" || status === "blocked";
}

// Formats a task's due date against `today` (yyyy-MM-dd, UTC, the same anchor
// the API seed uses). Only open tasks are flagged as due today or overdue.
export function dueLabel(dueOn: string | null, status: TaskState, today: string): DueLabel {
  if (!dueOn) {
    return { text: "No due date", tone: "none" };
  }

  if (isOpen(status) && dueOn === today) {
    return { text: "Due today", tone: "today" };
  }

  if (isOpen(status) && dueOn < today) {
    return { text: `Overdue · ${shortDate(dueOn)}`, tone: "overdue" };
  }

  return { text: `Due ${shortDate(dueOn)}`, tone: "plain" };
}

export function utcToday(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}
