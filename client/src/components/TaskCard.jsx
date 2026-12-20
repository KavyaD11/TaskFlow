import { CalendarDays, Check, Circle, Clock3, Pencil, Tag, Trash2 } from "lucide-react";
import { format, isValid, parseISO } from "date-fns";
import { getDueDateStatus } from "../utils/dueDate";

const STATUS_CYCLE = {
  Todo: "In Progress",
  "In Progress": "Completed",
  Completed: "Todo"
};

function parseDueDate(value) {
  if (!value) return null;
  const date = parseISO(String(value).slice(0, 10));
  return isValid(date) ? date : null;
}

function dueLabel(date, isDueToday) {
  if (!date) return "No due date";
  if (isDueToday) return "Due today";
  return format(date, "MMM d, yyyy");
}

export default function TaskCard({ task, onEdit, onDelete, onStatus }) {
  const parsedDue = parseDueDate(task.dueDate);
  const dueDateStatus = getDueDateStatus(task.dueDate);
  const overdue = task.status !== "Completed" && dueDateStatus.isOverdue;
  const isComplete = task.status === "Completed";
  const nextCycleStatus = STATUS_CYCLE[task.status] || "In Progress";
  const tags = Array.isArray(task.tags) ? task.tags.filter(Boolean) : [];

  return (
    <article className={`task-card ${isComplete ? "is-complete" : ""}`}>
      <button
        type="button"
        className={`check-circle ${isComplete ? "checked" : ""}`}
        title={isComplete ? "Mark as to do" : "Mark as completed"}
        aria-label={isComplete ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as completed`}
        onClick={() => onStatus(task, isComplete ? "Todo" : "Completed")}
      >
        {isComplete ? <Check size={14} /> : <Circle size={18} />}
      </button>
      <div className="task-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <div className="task-actions">
            <button
              type="button"
              className="icon-btn small"
              title="Edit task"
              aria-label={`Edit "${task.title}"`}
              onClick={() => onEdit(task)}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="icon-btn small danger-hover"
              title="Delete task"
              aria-label={`Delete "${task.title}"`}
              onClick={() => onDelete(task)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={`priority priority-${task.priority.toLowerCase()}`}>
            <i />{task.priority}
          </span>
          <span className="category-label">{task.category}</span>
          <span className={`due-label ${overdue ? "overdue" : ""}`}>
            <CalendarDays size={13} />{dueLabel(parsedDue, dueDateStatus.isDueToday)}{overdue ? " (Overdue)" : ""}
          </span>
          <button
            type="button"
            className={`status-label status-btn status-${task.status.toLowerCase().replace(/\s+/g, "-")}`}
            title={`Click to move to ${nextCycleStatus}`}
            aria-label={`Status ${task.status}. Click to change to ${nextCycleStatus}`}
            onClick={() => onStatus(task, nextCycleStatus)}
          >
            <Clock3 size={12} />{task.status}
          </button>
        </div>
        {tags.length > 0 && (
          <div className="task-tags" aria-label="Tags">
            {tags.map((tag) => (
              <span key={tag} className="task-tag">
                <Tag size={10} />{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
