"use client";

import { useState, type FormEvent } from "react";

import { ApiError, createTask, type TaskItem, type TaskListSummary, type TaskPriority } from "@/lib/api";

interface Props {
  lists: TaskListSummary[];
  defaultListId: string;
  onCreated: (task: TaskItem) => void;
}

interface FormError {
  title: string;
  detail: string;
}

function describe(error: unknown): FormError {
  if (error instanceof ApiError) {
    if (error.status === null) {
      return { title: "Cannot reach the API", detail: error.message };
    }
    return { title: error.status === 400 ? "The API rejected the task" : "The task was not saved", detail: error.message };
  }
  return { title: "The task was not saved", detail: "Something went wrong. Try again." };
}

export function TaskForm({ lists, defaultListId, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [listId, setListId] = useState(defaultListId);
  const [priority, setPriority] = useState<TaskPriority>("normal");
  const [dueOn, setDueOn] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [added, setAdded] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setAdded(false);
    try {
      const created = await createTask({
        title,
        notes: notes.trim() === "" ? undefined : notes,
        listId,
        priority,
        dueOn: dueOn === "" ? undefined : dueOn,
      });
      onCreated(created);
      setTitle("");
      setNotes("");
      setDueOn("");
      setAdded(true);
    } catch (caught) {
      setError(describe(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside className="form-panel" aria-labelledby="new-h">
      <div>
        <h2 id="new-h">New task</h2>
        <span className="muted">POST /api/tasks</span>
      </div>

      {error ? (
        <div role="alert" className="form-error">
          <strong>{error.title}</strong>
          <span>{error.detail}</span>
        </div>
      ) : null}

      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="f-title">Title</label>
          <input
            id="f-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Renew the passport"
            aria-invalid={error?.title === "The API rejected the task"}
          />
          <span className="muted">Required. 1 to 120 characters.</span>
        </div>

        <div className="field">
          <label htmlFor="f-notes">
            Notes <span>(optional)</span>
          </label>
          <textarea id="f-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="f-list">List</label>
            <select id="f-list" value={listId} onChange={(e) => setListId(e.target.value)}>
              {lists.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-prio">Priority</label>
            <select id="f-prio" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="f-due">
            Due date <span>(optional)</span>
          </label>
          <input id="f-due" type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
        </div>

        <button type="submit" className="submit" disabled={submitting}>
          {submitting ? "Adding…" : "Add task"}
        </button>
        {added ? (
          <span role="status" className="ok">
            Added. The task is in the list.
          </span>
        ) : null}
      </form>
    </aside>
  );
}
