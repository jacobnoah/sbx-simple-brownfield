"use client";

import { useCallback, useEffect, useState } from "react";

import { listLists, listTasks, type TaskItem, type TaskListSummary } from "@/lib/api";

import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";

type Load =
  | { state: "loading" }
  | { state: "error" }
  | { state: "loaded"; tasks: TaskItem[]; lists: TaskListSummary[] };

const INBOX = "inbox";

export function Board() {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [activeList, setActiveList] = useState<string>("all");

  const refresh = useCallback(async () => {
    setLoad({ state: "loading" });
    try {
      const [tasks, lists] = await Promise.all([listTasks(), listLists()]);
      setLoad({ state: "loaded", tasks, lists });
    } catch {
      setLoad({ state: "error" });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function onCreated(task: TaskItem) {
    setLoad((current) =>
      current.state === "loaded" ? { ...current, tasks: [task, ...current.tasks] } : current,
    );
  }

  const lists = load.state === "loaded" ? load.lists : [];
  const tasks = load.state === "loaded" ? load.tasks : [];
  const visible = activeList === "all" ? tasks : tasks.filter((task) => task.listId === activeList);
  const activeName = lists.find((list) => list.id === activeList)?.name;

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <div className="logo" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8.5l3 3 7-7" />
              </svg>
            </div>
            Taskboard
          </div>
          {load.state === "loaded" ? <span className="muted">{tasks.length} tasks</span> : null}
        </div>
      </header>

      <div className="layout">
        <main className="main" aria-labelledby="tasks-h">
          <div className="title-row">
            <h1 id="tasks-h">Tasks</h1>
            <span className="muted">GET /api/tasks and GET /api/lists</span>
          </div>

          {load.state === "loaded" ? (
            <div role="group" aria-label="Filter by list" className="chips">
              <button type="button" className="chip" aria-pressed={activeList === "all"} onClick={() => setActiveList("all")}>
                All <span className="chip-count">{tasks.length}</span>
              </button>
              {lists.map((list) => (
                <button
                  key={list.id}
                  type="button"
                  className="chip"
                  aria-pressed={activeList === list.id}
                  onClick={() => setActiveList(list.id)}
                >
                  {list.name}{" "}
                  <span className="chip-count">{tasks.filter((task) => task.listId === list.id).length}</span>
                </button>
              ))}
            </div>
          ) : null}

          {load.state === "loading" ? (
            <div role="status" aria-live="polite" className="skeletons">
              <span className="muted">Loading tasks…</span>
              {[0, 1, 2, 3].map((n) => (
                <div key={n} className="skeleton">
                  <div className="bar" />
                  <div className="bar bar-short" />
                </div>
              ))}
            </div>
          ) : null}

          {load.state === "error" ? (
            <div role="alert" className="alert">
              <strong>Can&apos;t reach the Taskboard API</strong>
              <p>
                The request to /api/tasks failed. Check that the API is running and that API_URL in
                web/.env.local points at it.
              </p>
              <div>
                <button type="button" onClick={() => void refresh()}>
                  Try again
                </button>
              </div>
            </div>
          ) : null}

          {load.state === "loaded" && visible.length === 0 ? (
            <div className="empty">
              <strong>{activeName ? `No tasks in ${activeName}` : "No tasks yet"}</strong>
              <span>Use the form to add the first one. It shows up here right away.</span>
            </div>
          ) : null}

          {load.state === "loaded" && visible.length > 0 ? <TaskList tasks={visible} lists={lists} /> : null}
        </main>

        {load.state === "loaded" ? (
          <TaskForm
            lists={lists}
            defaultListId={lists.some((list) => list.id === INBOX) ? INBOX : (lists[0]?.id ?? INBOX)}
            onCreated={onCreated}
          />
        ) : null}
      </div>
    </>
  );
}
