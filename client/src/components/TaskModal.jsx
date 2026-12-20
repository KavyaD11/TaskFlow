import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useDialogFocus } from "../hooks/useDialogFocus";

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 24;

const empty = {
  title: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  status: "Todo",
  dueDate: "",
  tags: ""
};

function toDateInputValue(value) {
  if (!value) return "";
  const iso = typeof value === "string" ? value : new Date(value).toISOString();
  return iso.slice(0, 10);
}

export default function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dialogRef = useDialogFocus(true);

  useEffect(() => {
    setError("");
    if (task) {
      setForm({
        title: task.title || "",
        description: task.description || "",
        category: task.category || "Personal",
        priority: task.priority || "Medium",
        status: task.status || "Todo",
        dueDate: toDateInputValue(task.dueDate),
        tags: Array.isArray(task.tags) ? task.tags.join(", ") : ""
      });
    } else {
      setForm(empty);
    }
  }, [task]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  const change = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");

    const trimmedTitle = form.title.trim();
    if (trimmedTitle.length < 2) {
      setError("Please enter a title with at least 2 characters.");
      return;
    }

    const parsedTags = [];
    const seen = new Set();
    for (const raw of form.tags.split(",")) {
      const tag = raw.trim();
      if (!tag) continue;
      if (tag.length > MAX_TAG_LENGTH) {
        setError(`Each tag cannot exceed ${MAX_TAG_LENGTH} characters ("${tag.slice(0, 16)}...").`);
        return;
      }
      const key = tag.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        parsedTags.push(tag);
      }
    }
    if (parsedTags.length > MAX_TAGS) {
      setError(`You can add at most ${MAX_TAGS} tags per task.`);
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
        status: form.status,
        dueDate: form.dueDate || null,
        tags: parsedTags
      });
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      const message = Array.isArray(serverErrors) && serverErrors.length
        ? serverErrors.join(" ")
        : err.response?.data?.message;
      setError(message || "Unable to save this task.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        tabIndex={-1}
        onSubmit={submit}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">TASK DETAILS</span>
            <h2 id="task-modal-title">{task ? "Edit task" : "Create a task"}</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            disabled={saving}
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        {error && <div className="alert" role="alert">{error}</div>}

        <label>
          Task title
          <input
            data-dialog-initial-focus
            maxLength={100}
            required
            minLength={2}
            placeholder="e.g. Finish project presentation"
            value={form.title}
            onChange={(e) => change("title", e.target.value)}
          />
        </label>

        <label>
          Description
          <textarea
            rows={3}
            maxLength={1000}
            placeholder="Add a few details..."
            value={form.description}
            onChange={(e) => change("description", e.target.value)}
          />
        </label>

        <div className="form-grid">
          <label>
            Category
            <select value={form.category} onChange={(e) => change("category", e.target.value)}>
              {["Work", "Study", "Personal", "Other"].map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Priority
            <select value={form.priority} onChange={(e) => change("priority", e.target.value)}>
              {["Low", "Medium", "High"].map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select value={form.status} onChange={(e) => change("status", e.target.value)}>
              {["Todo", "In Progress", "Completed"].map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => change("dueDate", e.target.value)}
            />
          </label>
        </div>

        <label>
          Tags <span className="muted">(comma separated, max {MAX_TAGS})</span>
          <input
            placeholder="design, assignment"
            value={form.tags}
            onChange={(e) => change("tags", e.target.value)}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-quiet" disabled={saving} onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : task ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
