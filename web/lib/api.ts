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

export interface TaskListSummary {
  id: string;
  name: string;
  taskCount: number;
  openTaskCount: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface NewTask {
  title: string;
  notes?: string;
  listId: string;
  priority: TaskPriority;
  dueOn?: string;
}

/** An error the user can read: either a problem+json body or a network failure. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly code: string | null,
  ) {
    super(message);
  }
}

const PAGE_SIZE = 100;

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const problem = await response.json();
    const message = problem.detail ?? problem.title ?? `Request failed with status ${response.status}.`;
    return new ApiError(message, response.status, problem.code ?? null);
  } catch {
    return new ApiError(`Request failed with status ${response.status}.`, response.status, null);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new ApiError("Cannot reach the Taskboard API.", null, null);
  }
  if (!response.ok) {
    throw await toApiError(response);
  }
  return (await response.json()) as T;
}

async function allPages<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  for (;;) {
    const page = await request<Page<T>>(`${path}?limit=${PAGE_SIZE}&offset=${items.length}`);
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= page.total) {
      return items;
    }
  }
}

export const listTasks = () => allPages<TaskItem>("/api/tasks");
export const listLists = () => allPages<TaskListSummary>("/api/lists");

export function createTask(task: NewTask): Promise<TaskItem> {
  return request<TaskItem>("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
}
