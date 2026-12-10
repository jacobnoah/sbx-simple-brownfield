// Wire types for the Taskboard API. They mirror the C# records in
// src/Taskboard.Api: TaskItem, TaskListSummary, Page<T> and the RFC 9457
// problem+json body written by AppExceptionHandler.

export type TaskState = "todo" | "inProgress" | "blocked" | "done" | "cancelled";

export type TaskPriority = "low" | "normal" | "high" | "urgent";

export interface TaskItem {
  id: string;
  title: string;
  notes: string | null;
  listId: string;
  status: TaskState;
  priority: TaskPriority;
  dueOn: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface TaskList {
  id: string;
  name: string;
  createdAt: string;
  taskCount: number;
  openTaskCount: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface Problem {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  details?: unknown;
}

export interface CreateTaskInput {
  title: string;
  notes?: string;
  listId?: string;
  priority?: TaskPriority;
  dueOn?: string;
}
