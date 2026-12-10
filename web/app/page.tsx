import { connection } from "next/server";
import { Suspense } from "react";

import { apiUrl, getAllLists, getAllTasks } from "@/lib/api";
import { utcToday } from "@/lib/board";
import type { TaskItem, TaskList } from "@/lib/types";

import { ApiDown } from "./api-down";
import { Board } from "./board";
import styles from "./page.module.css";
import { TaskForm } from "./task-form";

export default function Home() {
  return (
    <Suspense fallback={<Header />}>
      <BoardPage />
    </Suspense>
  );
}

async function BoardPage() {
  // The board is live data: render it per request, never at build time.
  await connection();

  let tasks: TaskItem[];
  let lists: TaskList[];

  try {
    [tasks, lists] = await Promise.all([getAllTasks(), getAllLists()]);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    return (
      <>
        <Header />
        <main className={styles.main}>
          <ApiDown address={apiUrl()} reason={reason} />
        </main>
      </>
    );
  }

  const listNames = new Map(lists.map((list) => [list.id, list.name]));
  const listOptions = lists
    .map((list) => ({ id: list.id, name: list.name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <Header summary={`${tasks.length} tasks across ${lists.length} lists`} />
      <main className={styles.main}>
        <TaskForm lists={listOptions} />
        <Board tasks={tasks} listNames={listNames} today={utcToday()} />
      </main>
    </>
  );
}

function Header({ summary }: { summary?: string }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.brand}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={styles.logo}
          >
            <rect x="3" y="4" width="5" height="16" rx="1.5" />
            <rect x="9.5" y="4" width="5" height="11" rx="1.5" />
            <rect x="16" y="4" width="5" height="7" rx="1.5" />
          </svg>
          <h1 className={styles.title}>Taskboard</h1>
        </div>
        {summary && <p className={styles.summary}>{summary}</p>}
      </div>
    </header>
  );
}
