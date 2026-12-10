"use client";

import { useState, useTransition, type FormEvent } from "react";

import { PRIORITIES } from "@/lib/board";
import type { TaskPriority } from "@/lib/types";

import { createTaskAction, type NewTaskFields } from "./actions";
import styles from "./page.module.css";

const MAX_TITLE = 120;

const EMPTY: NewTaskFields = {
  title: "",
  notes: "",
  listId: "inbox",
  priority: "normal",
  dueOn: "",
};

interface ListOption {
  id: string;
  name: string;
}

export function TaskForm({ lists }: { lists: ListOption[] }) {
  const [fields, setFields] = useState<NewTaskFields>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof NewTaskFields>(key: K, value: NewTaskFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await createTaskAction(fields);

      if (result.ok) {
        setFields(EMPTY);
        setError(null);
      } else {
        // Keep every typed value so the user can fix the one that failed.
        setError(result.error);
      }
    });
  }

  return (
    <section className={styles.panel} aria-labelledby="new-task-heading">
      <h2 id="new-task-heading" className={styles.panelHeading}>
        New task
      </h2>
      <form className={styles.form} onSubmit={onSubmit}>
        <div className={styles.row}>
          <div className={`${styles.field} ${styles.titleField}`}>
            <div className={styles.labelRow}>
              <label htmlFor="title" className={styles.label}>
                Title
              </label>
              <span className={styles.counter}>
                {fields.title.length}/{MAX_TITLE}
              </span>
            </div>
            <input
              id="title"
              name="title"
              type="text"
              className={styles.input}
              maxLength={MAX_TITLE}
              required
              placeholder="What needs doing?"
              value={fields.title}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "new-task-error" : undefined}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>
          <div className={`${styles.field} ${styles.listField}`}>
            <label htmlFor="list" className={styles.label}>
              List
            </label>
            <select
              id="list"
              name="listId"
              className={styles.input}
              value={fields.listId}
              onChange={(e) => set("listId", e.target.value)}
            >
              {lists.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.name}
                </option>
              ))}
            </select>
          </div>
          <div className={`${styles.field} ${styles.priorityField}`}>
            <label htmlFor="priority" className={styles.label}>
              Priority
            </label>
            <select
              id="priority"
              name="priority"
              className={styles.input}
              value={fields.priority}
              onChange={(e) => set("priority", e.target.value as TaskPriority)}
            >
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className={`${styles.field} ${styles.dueField}`}>
            <label htmlFor="due" className={styles.label}>
              Due date <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="due"
              name="dueOn"
              type="date"
              className={styles.input}
              value={fields.dueOn}
              onChange={(e) => set("dueOn", e.target.value)}
            />
          </div>
        </div>
        <div className={styles.row}>
          <div className={`${styles.field} ${styles.notesField}`}>
            <label htmlFor="notes" className={styles.label}>
              Notes <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              className={styles.textarea}
              value={fields.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
          <button type="submit" className={styles.button} disabled={pending}>
            {pending ? "Adding..." : "Add task"}
          </button>
        </div>
        {error && (
          <div id="new-task-error" role="alert" className={styles.alert}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={styles.alertIcon}
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v6" />
              <path d="M12 16.5v.5" />
            </svg>
            <div>
              <strong className={styles.alertLead}>The task was not created.</strong> {error}
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
