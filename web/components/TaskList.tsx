import type { TaskItem, TaskListSummary } from "@/lib/api";
import { PRIORITY_LABELS, STATUS_LABELS, dueLabel } from "@/lib/format";

function TaskCard({ task }: { task: TaskItem }) {
  const due = dueLabel(task.dueOn, task.status);
  const closed = task.status === "done" || task.status === "cancelled";

  return (
    <li className={closed ? "card card-done" : "card"}>
      <div className="card-text">
        <span className="card-title">{task.title}</span>
        {task.notes ? <span className="card-notes">{task.notes}</span> : null}
      </div>
      <div className="badges">
        <span className={`badge status-${task.status}`}>{STATUS_LABELS[task.status]}</span>
        <span className={`badge prio-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
        <span className={`due due-${due.kind}`}>{due.label}</span>
      </div>
    </li>
  );
}

/** Tasks grouped under their list, in the order the API returns the lists. */
export function TaskList({ tasks, lists }: { tasks: TaskItem[]; lists: TaskListSummary[] }) {
  const groups = lists
    .map((list) => ({ list, tasks: tasks.filter((task) => task.listId === list.id) }))
    .filter((group) => group.tasks.length > 0);

  return (
    <div className="groups">
      {groups.map(({ list, tasks: inList }) => (
        <section key={list.id} className="group" aria-label={list.name}>
          <div className="group-head">
            <h2>{list.name}</h2>
            <span className="muted">{inList.length}</span>
          </div>
          <ul className="cards">
            {inList.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
