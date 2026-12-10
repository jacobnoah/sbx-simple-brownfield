import { dueLabel, groupByStatus, priorityLabel } from "@/lib/board";
import type { TaskItem } from "@/lib/types";

import styles from "./page.module.css";

interface BoardProps {
  tasks: TaskItem[];
  listNames: Map<string, string>;
  today: string;
}

export function Board({ tasks, listNames, today }: BoardProps) {
  const columns = groupByStatus(tasks);

  return (
    <section aria-label="Board" className={styles.boardScroll}>
      <div className={styles.board}>
        {columns.map((column) => (
          <section key={column.status} aria-label={column.label} className={styles.column}>
            <header className={styles.columnHeader}>
              <div className={styles.columnTitle}>
                <span aria-hidden="true" className={`${styles.dot} ${styles[`dot-${column.status}`]}`} />
                <h3 className={styles.columnHeading}>{column.label}</h3>
              </div>
              <span className={styles.count}>{column.tasks.length}</span>
            </header>
            {column.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                listName={listNames.get(task.listId) ?? task.listId}
                today={today}
              />
            ))}
            {column.tasks.length === 0 && <p className={styles.empty}>No tasks</p>}
          </section>
        ))}
      </div>
    </section>
  );
}

function TaskCard({ task, listName, today }: { task: TaskItem; listName: string; today: string }) {
  const due = dueLabel(task.dueOn, task.status, today);
  const cancelled = task.status === "cancelled";

  return (
    <article className={styles.card}>
      <h4 className={cancelled ? `${styles.cardTitle} ${styles.cancelled}` : styles.cardTitle}>
        {task.title}
      </h4>
      <div className={styles.meta}>
        <span className={`${styles.chip} ${styles[`chip-${task.priority}`]}`}>
          {priorityLabel(task.priority)}
        </span>
        <span className={styles[`due-${due.tone}`]}>{due.text}</span>
        <span className={styles.listName}>{listName}</span>
      </div>
    </article>
  );
}
