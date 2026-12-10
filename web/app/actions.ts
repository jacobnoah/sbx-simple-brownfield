"use server";

import { revalidatePath } from "next/cache";

import { ApiProblemError, ApiUnreachableError, apiUrl, createTask } from "@/lib/api";
import type { CreateTaskInput, TaskPriority } from "@/lib/types";

export interface NewTaskFields {
  title: string;
  notes: string;
  listId: string;
  priority: TaskPriority;
  dueOn: string;
}

export type CreateTaskResult = { ok: true } | { ok: false; error: string };

export async function createTaskAction(fields: NewTaskFields): Promise<CreateTaskResult> {
  // Send only what the user filled in, so the API applies its own defaults.
  const input: CreateTaskInput = { title: fields.title };

  if (fields.notes.trim()) {
    input.notes = fields.notes;
  }

  if (fields.listId) {
    input.listId = fields.listId;
  }

  if (fields.priority) {
    input.priority = fields.priority;
  }

  if (fields.dueOn) {
    input.dueOn = fields.dueOn;
  }

  try {
    await createTask(input);
  } catch (error) {
    if (error instanceof ApiProblemError) {
      return { ok: false, error: error.message };
    }

    if (error instanceof ApiUnreachableError) {
      return { ok: false, error: `The API at ${apiUrl() ?? "API_URL"} could not be reached.` };
    }

    throw error;
  }

  revalidatePath("/");
  return { ok: true };
}
