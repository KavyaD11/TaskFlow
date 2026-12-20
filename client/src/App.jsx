import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownUp, ArrowUpRight, Bell, CalendarDays, CheckCheck,
  CheckCircle2, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command, Filter,
  LayoutDashboard, ListTodo, Plus, Search, SlidersHorizontal, Sparkles, Target,
  TrendingUp, TriangleAlert, X
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { format } from "date-fns";
import { taskApi } from "./services/api";
import TaskCard from "./components/TaskCard";
import TaskModal from "./components/TaskModal";
import { useDialogFocus } from "./hooks/useDialogFocus";

const PAGE_LIMIT = 20;
const initialStats = { total: 0, completed: 0, todo: 0, inProgress: 0, overdue: 0, completionRate: 0 };
const initialPagination = { total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 0 };

const STATUS_TO_NAV = {
  "All tasks": "Overview",
  "In Progress": "In progress",
  Completed: "Completed",
  Todo: "My tasks"
};

const CATEGORIES = [
  { name: "Work", dot: "dot-blue" },
  { name: "Study", dot: "dot-purple" },
  { name: "Personal", dot: "dot-orange" },
  { name: "Other", dot: "dot-green" }
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(initialStats);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [status, setStatus] = useState("All tasks");
  const [priority, setPriority] = useState("All priorities");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [activeNav, setActiveNav] = useState("Overview");
  const [toast, setToast] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const toastTimerRef = useRef(null);
  const requestIdRef = useRef(0);
  const notifRef = useRef(null);
  const helpDialogRef = useDialogFocus(helpOpen);

  const notify = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, status, priority, category, sort]);

  useEffect(() => {
    if (!notifOpen) return;
    function handleOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  useEffect(() => {
    if (!helpOpen) return;
    function handleKey(event) {
      if (event.key === "Escape") setHelpOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [helpOpen]);

  const load = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");
    try {
      const params = { sort, page, limit: PAGE_LIMIT };
      if (debouncedQuery) params.search = debouncedQuery;
      if (status !== "All tasks") params.status = status;
      if (priority !== "All priorities") params.priority = priority;
      if (category !== "All categories") params.category = category;
      const [taskResponse, statsResponse] = await Promise.all([
        taskApi.list(params),
        taskApi.stats()
      ]);
      if (requestId !== requestIdRef.current) return;
      setTasks(taskResponse.data.data || []);
      setPagination(taskResponse.data.pagination || initialPagination);
      setStats(statsResponse.data.data || initialStats);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err.response?.data?.message ||
        "Couldn't connect to TaskFlow. Check that the API and MongoDB are running."
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [debouncedQuery, status, priority, category, sort, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const today = format(new Date(), "EEEE, MMMM d, yyyy");
  const chartData = useMemo(() => [
    { name: "Completed", value: stats.completed, color: "#6c63e8" },
    { name: "In progress", value: stats.inProgress, color: "#f2ad59" },
    { name: "To do", value: stats.todo, color: "#dfe2ed" }
  ].filter((x) => x.value > 0), [stats]);

  const hasFilters = Boolean(
    query.trim() ||
    status !== "All tasks" ||
    priority !== "All priorities" ||
    category !== "All categories" ||
    sort !== "newest"
  );

  async function saveTask(payload) {
    if (editing) await taskApi.update(editing._id, payload);
    else await taskApi.create(payload);
    setModalOpen(false);
    setEditing(null);
    notify(editing ? "Task updated successfully" : "Task created successfully");
    await load();
  }

  async function changeStatus(task, nextStatus) {
    try {
      await taskApi.updateStatus(task._id, nextStatus);
      const message = nextStatus === "Completed"
        ? "Nice work — task completed!"
        : nextStatus === "In Progress"
          ? "Task moved to In progress"
          : "Task moved back to To do";
      notify(message);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task.");
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await taskApi.remove(task._id);
      notify("Task deleted");
      if (tasks.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await load();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task.");
    }
  }

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (task) => { setEditing(task); setModalOpen(true); };

  const clearFilters = () => {
    setQuery("");
    setDebouncedQuery("");
    setStatus("All tasks");
    setPriority("All priorities");
    setCategory("All categories");
    setSort("newest");
    setPage(1);
    setActiveNav("Overview");
  };

  const handleStatusChange = (nextStatus) => {
    setStatus(nextStatus);
    setActiveNav(STATUS_TO_NAV[nextStatus] || "My tasks");
  };

  const selectCategory = (name) => {
    setCategory((current) => (current === name ? "All categories" : name));
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Command size={19} /></div>
          <span>taskflow<span className="brand-dot">.</span></span>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">T</div>
          <div>
            <strong>My workspace</strong>
            <small>Personal plan</small>
          </div>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          <button
            type="button"
            title="Overview"
            aria-label="Overview"
            className={activeNav === "Overview" ? "active" : ""}
            onClick={() => {
              setActiveNav("Overview");
              setStatus("All tasks");
              setCategory("All categories");
            }}
          >
            <LayoutDashboard size={18} />Overview
          </button>
          <button
            type="button"
            title="My tasks"
            aria-label="My tasks"
            className={activeNav === "My tasks" ? "active" : ""}
            onClick={() => {
              setActiveNav("My tasks");
              setStatus("All tasks");
              setCategory("All categories");
            }}
          >
            <ListTodo size={18} />My tasks<span className="nav-count">{stats.total}</span>
          </button>
          <button
            type="button"
            title="In progress"
            aria-label="In progress"
            className={activeNav === "In progress" ? "active" : ""}
            onClick={() => {
              setStatus("In Progress");
              setCategory("All categories");
              setActiveNav("In progress");
            }}
          >
            <Activity size={18} />In progress
          </button>
          <button
            type="button"
            title="Completed"
            aria-label="Completed"
            className={activeNav === "Completed" ? "active" : ""}
            onClick={() => {
              setStatus("Completed");
              setCategory("All categories");
              setActiveNav("Completed");
            }}
          >
            <CheckCircle2 size={18} />Completed
          </button>
        </nav>
        <div className="nav-caption category-caption">CATEGORIES</div>
        <nav className="side-nav category-nav" aria-label="Category filters">
          {CATEGORIES.map((item) => (
            <button
              type="button"
              key={item.name}
              title={`Filter by ${item.name}`}
              aria-pressed={category === item.name}
              className={category === item.name ? "active" : ""}
              onClick={() => selectCategory(item.name)}
            >
              <span className={`category-dot ${item.dot}`} />{item.name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={16} /></div>
            <strong>Make room for focus.</strong>
            <p>Small steps add up to big progress.</p>
            <div className="upgrade-progress">
              <span style={{ width: `${stats.completionRate}%` }} />
            </div>
            <small>{stats.completionRate}% completed</small>
          </div>
          <button type="button" className="help-link" onClick={() => setHelpOpen(true)}>
            <CircleHelp size={17} />Help &amp; feedback
          </button>
          <div className="profile">
            <div className="profile-avatar">T</div>
            <div>
              <strong>My account</strong>
              <small>TaskFlow user</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activeNav}</strong></div>
          <div className="topbar-right">
            <span className="date-today"><CalendarDays size={15} />{today}</span>
            <div className="notif-wrap" ref={notifRef}>
              <button
                type="button"
                className="icon-btn notification"
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((open) => !open)}
              >
                <Bell size={18} />
                {stats.overdue > 0 && <i />}
              </button>
              {notifOpen && (
                <div className="notif-popover" role="region" aria-label="Task summary notifications">
                  <strong>Workspace alerts</strong>
                  {stats.overdue > 0 ? (
                    <p>{stats.overdue} {stats.overdue === 1 ? "task is" : "tasks are"} overdue and need attention.</p>
                  ) : (
                    <p>You&apos;re all caught up — no overdue tasks!</p>
                  )}
                  <div className="notif-meta">
                    <span>{stats.inProgress} in progress</span>
                    <span>{stats.todo} to do</span>
                  </div>
                </div>
              )}
            </div>
            <div className="top-avatar" aria-hidden="true">T</div>
          </div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">YOUR PRODUCTIVITY SPACE</div>
              <h1>Good things take <span>focus.</span></h1>
              <p>Here&apos;s what&apos;s happening with your tasks today.</p>
            </div>
            <button type="button" className="btn btn-primary create-btn" onClick={openCreate}>
              <Plus size={17} />Create new task
            </button>
          </section>

          {error && (
            <div className="connection-alert" role="alert">
              <TriangleAlert size={18} />
              <div>
                <strong>Connection issue</strong>
                <p>{error}</p>
              </div>
              <button type="button" onClick={load} className="btn btn-quiet">Retry</button>
            </div>
          )}

          <section className="stats-grid">
            <StatCard label="Total tasks" value={stats.total} icon={<ListTodo />} tone="violet" note="Across your workspace" />
            <StatCard label="Completed" value={stats.completed} icon={<CheckCheck />} tone="green" note={`${stats.completionRate}% completion rate`} />
            <StatCard label="In progress" value={stats.inProgress} icon={<Activity />} tone="amber" note="Currently underway" />
            <StatCard label="Overdue" value={stats.overdue} icon={<TriangleAlert />} tone="rose" note="Needs your attention" />
          </section>

          <section className="content-grid">
            <div className="tasks-panel panel">
              <div className="panel-heading">
                <div>
                  <div className="eyebrow">STAY ON TOP OF IT</div>
                  <h2>Your tasks <span className="task-total">{pagination.total}</span></h2>
                </div>
                {hasFilters && (
                  <button type="button" className="text-btn" onClick={clearFilters}>
                    Clear filters <X size={13} />
                  </button>
                )}
              </div>
              <div className="toolbar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    aria-label="Search tasks"
                    placeholder="Search title, description, or tag..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  {query && (
                    <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="filter-control">
                  <Filter size={15} />
                  <select aria-label="Filter by status" value={status} onChange={(e) => handleStatusChange(e.target.value)}>
                    <option value="All tasks">All tasks</option>
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="filter-control category-filter">
                  <select
                    aria-label="Filter by category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="All categories">All categories</option>
                    {CATEGORIES.map((item) => (
                      <option key={item.name} value={item.name}>{item.name}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-control priority-filter">
                  <SlidersHorizontal size={15} />
                  <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="All priorities">All priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="filter-control sort-control">
                  <ArrowDownUp size={15} />
                  <select aria-label="Sort tasks" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="dueDate">Due date</option>
                    <option value="priority">Priority</option>
                  </select>
                </div>
              </div>
              {category !== "All categories" && (
                <div className="active-filter">
                  Category: {category}
                  <button type="button" aria-label="Remove category filter" onClick={() => setCategory("All categories")}>
                    <X size={13} />
                  </button>
                </div>
              )}
              <div className="task-list">
                {loading ? (
                  <div className="empty-state">
                    <div className="spinner" />
                    <p>Loading your tasks...</p>
                  </div>
                ) : tasks.length ? (
                  tasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={openEdit}
                      onDelete={deleteTask}
                      onStatus={changeStatus}
                    />
                  ))
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon"><Target size={24} /></div>
                    <h3>No tasks found</h3>
                    <p>{error ? "Check your connection and try again." : "A clear space is a great place to start. Add your first task."}</p>
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                      <Plus size={16} />Create a task
                    </button>
                  </div>
                )}
              </div>
              {pagination.totalPages > 1 && (
                <div className="pagination-bar" aria-label="Pagination">
                  <button
                    type="button"
                    className="btn btn-quiet pagination-btn"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  >
                    <ChevronLeft size={14} />Previous
                  </button>
                  <span>Page {pagination.page} of {pagination.totalPages}</span>
                  <button
                    type="button"
                    className="btn btn-quiet pagination-btn"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
                  >
                    Next<ChevronRight size={14} />
                  </button>
                </div>
              )}
              <div className="list-footer">
                <span>
                  Showing {tasks.length} of {pagination.total} {pagination.total === 1 ? "task" : "tasks"}
                </span>
                <span>You&apos;re making progress <span className="footer-sparkle">✦</span></span>
              </div>
            </div>

            <div className="right-column">
              <section className="panel progress-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">A LITTLE EVERY DAY</div>
                    <h2>Progress overview</h2>
                  </div>
                  <span className="heading-icon"><TrendingUp size={17} /></span>
                </div>
                <div className="progress-visual">
                  <div className="donut-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.length ? chartData : [{ name: "No tasks", value: 1, color: "#eceef5" }]}
                          dataKey="value"
                          innerRadius={48}
                          outerRadius={63}
                          paddingAngle={chartData.length > 1 ? 3 : 0}
                          stroke="none"
                        >
                          {(chartData.length ? chartData : [{ color: "#eceef5" }]).map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        {chartData.length > 0 && <Tooltip />}
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="donut-center">
                      <strong>{stats.completionRate}%</strong>
                      <small>complete</small>
                    </div>
                  </div>
                  <div className="legend">
                    {[
                      { name: "Completed", value: stats.completed, color: "#6c63e8" },
                      { name: "In progress", value: stats.inProgress, color: "#f2ad59" },
                      { name: "To do", value: stats.todo, color: "#dfe2ed" }
                    ].map((x) => (
                      <div className="legend-row" key={x.name}>
                        <i style={{ background: x.color }} />
                        <span>{x.name}</span>
                        <strong>{x.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="progress-note">
                  <Sparkles size={15} />
                  <span>Every completed task is a step forward.</span>
                </div>
              </section>
              <section className="focus-card">
                <div className="focus-decoration"><Sparkles size={20} /></div>
                <div className="eyebrow">A GENTLE REMINDER</div>
                <h2>One thing at a time.</h2>
                <p>Progress isn&apos;t about doing everything. It&apos;s about giving your attention to what matters most.</p>
                <button type="button" onClick={openCreate}>
                  Plan your next step <ArrowUpRight size={15} />
                </button>
              </section>
              <section className="mini-summary panel">
                <div className="mini-summary-title"><Clock3 size={16} /><strong>Today&apos;s snapshot</strong></div>
                <div className="mini-row"><span>Tasks to do</span><strong>{stats.todo}</strong></div>
                <div className="mini-row"><span>Currently in progress</span><strong>{stats.inProgress}</strong></div>
                <div className="mini-row"><span>Completed so far</span><strong>{stats.completed}</strong></div>
              </section>
            </div>
          </section>
          <footer className="app-footer">
            <span>© {new Date().getFullYear()} TaskFlow</span>
            <span>Made for more focused days <span>✦</span></span>
          </footer>
        </div>
      </main>
      {modalOpen && (
        <TaskModal
          task={editing}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSave={saveTask}
        />
      )}
      {helpOpen && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setHelpOpen(false)}>
          <div
            ref={helpDialogRef}
            className="modal help-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-modal-title"
            tabIndex={-1}
          >
            <div className="modal-head">
              <div>
                <span className="eyebrow">QUICK GUIDE</span>
                <h2 id="help-modal-title" data-dialog-initial-focus tabIndex={-1}>Help &amp; Tips</h2>
              </div>
              <button type="button" className="icon-btn" aria-label="Close help modal" onClick={() => setHelpOpen(false)}>
                <X size={19} />
              </button>
            </div>
            <ul className="help-list">
              <li>Click the <strong>status pill</strong> on any task card to cycle between Todo, In Progress, and Completed.</li>
              <li>Click the <strong>circle check</strong> to quickly mark a task complete or move it back to To do.</li>
              <li>Use the <strong>search bar</strong> to match task titles, descriptions, or tags.</li>
              <li>Add comma-separated <strong>tags</strong> (up to 10 tags, 24 characters each) to organize related tasks.</li>
              <li>Tasks due today are not marked overdue until the next day (UTC).</li>
              <li>Press <strong>Escape</strong> to close any dialog.</li>
            </ul>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setHelpOpen(false)}>Got it</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status" aria-live="polite"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

function StatCard({ label, value, icon, tone, note }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </article>
  );
}
