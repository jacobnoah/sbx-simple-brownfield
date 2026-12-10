// Server-only client for the Taskboard API. Every call runs on the Next.js
// server, so the browser never talks to the API and the API needs no CORS.

import "server-only";

import { collectPages } from "./paging.ts";
import type { CreateTaskInput, Page, Problem, TaskItem, TaskList } from "./types.ts";

// Thrown when the API cannot be reached or API_URL is not set.
export class ApiUnreachableError extends Error {}

// Thrown when the API answers with a non-2xx status.
export class ApiProblemError extends Error {
  constructor(
    public readonly status: number,
    public readonly problem: Problem | null,
  ) {
    super(problem?.detail ?? `The API returned ${status}.`);
  }
}

export function apiUrl(): string | undefined {
  return process.env.API_URL?.replace(/\/+$/, "") || undefined;
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const base = apiUrl();

  if (!base) {
    throw new ApiUnreachableError("API_URL is not set.");
  }

  let response: Response;

  try {
    response = await fetch(`${base}${path}`, { ...init, cache: "no-store" });
  } catch (error) {
    const cause = (error as { cause?: { code?: string } }).cause?.code;
    const message = error instanceof Error ? error.message : String(error);
    throw new ApiUnreachableError(cause ? `${message} (${cause})` : message);
  }

  if (!response.ok) {
    let problem: Problem | null = null;

    try {
      problem = (await response.json()) as Problem;
    } catch {
      problem = null;
    }

    throw new ApiProblemError(response.status, problem);
  }

  return response;
}

async function getPage<T>(path: string, limit: number, offset: number): Promise<Page<T>> {
  const response = await request(`${path}?limit=${limit}&offset=${offset}`);
  return (await response.json()) as Page<T>;
}

export function getAllTasks(): Promise<TaskItem[]> {
  return collectPages((limit, offset) => getPage<TaskItem>("/api/tasks", limit, offset));
}

export function getAllLists(): Promise<TaskList[]> {
  return collectPages((limit, offset) => getPage<TaskList>("/api/lists", limit, offset));
}

export async function createTask(input: CreateTaskInput): Promise<TaskItem> {
  const response = await request("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return (await response.json()) as TaskItem;
}
