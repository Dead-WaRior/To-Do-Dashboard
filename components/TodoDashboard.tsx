"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { supabase, type Todo, type TodoStatus } from "@/lib/supabase";
import styles from "./TodoDashboard.module.css";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_ORDER: TodoStatus[] = [
  "in_progress",
  "blocked",
  "pending",
  "completed",
];

const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(iso));

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(iso));

// ─── Status / Priority chips ──────────────────────────────────────────────────

function StatusBadge({ status }: { status: TodoStatus }) {
  const labels: Record<TodoStatus, string> = {
    pending: "PENDING",
    in_progress: "IN PROGRESS",
    completed: "COMPLETED",
    blocked: "BLOCKED",
  };
  return (
    <span className={`${styles.badge} ${styles[`status_${status}`]}`}>
      <span className={styles.dot} />
      {labels[status]}
    </span>
  );
}

function PriorityTag({ priority }: { priority: Todo["priority"] }) {
  return (
    <span className={`${styles.priorityTag} ${styles[`priority_${priority}`]}`}>
      {priority.toUpperCase()}
    </span>
  );
}

// ─── Status selector dropdown ─────────────────────────────────────────────────

const ALL_STATUSES: TodoStatus[] = [
  "pending",
  "in_progress",
  "completed",
  "blocked",
];

function StatusSelector({
  current,
  todoId,
  onUpdate,
}: {
  current: TodoStatus;
  todoId: string;
  onUpdate: (id: string, status: TodoStatus) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = async (s: TodoStatus) => {
    if (s === current) { setOpen(false); return; }
    setLoading(true);
    setOpen(false);
    await onUpdate(todoId, s);
    setLoading(false);
  };

  return (
    <div className={styles.selector} ref={ref}>
      <button
        className={styles.selectorTrigger}
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        title="Change status"
      >
        {loading ? (
          <span className={styles.selectorSpinner} />
        ) : (
          <StatusBadge status={current} />
        )}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul className={styles.dropdown}>
          {ALL_STATUSES.map((s) => (
            <li key={s} onClick={() => select(s)} className={s === current ? styles.dropdownActive : ""}>
              <StatusBadge status={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Stats bar ────────────────────────────────────────────────────────────────

function StatsBar({ todos }: { todos: Todo[] }) {
  const counts = todos.reduce(
    (acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; },
    {} as Record<string, number>
  );
  const total = todos.length;
  const completedPct = total ? Math.round(((counts.completed || 0) / total) * 100) : 0;

  return (
    <div className={styles.statsBar}>
      <div className={styles.statsItem}>
        <span className={styles.statsValue}>{total}</span>
        <span className={styles.statsLabel}>TOTAL</span>
      </div>
      <div className={styles.statsItem}>
        <span className={`${styles.statsValue} ${styles.colorInProgress}`}>{counts.in_progress || 0}</span>
        <span className={styles.statsLabel}>RUNNING</span>
      </div>
      <div className={styles.statsItem}>
        <span className={`${styles.statsValue} ${styles.colorBlocked}`}>{counts.blocked || 0}</span>
        <span className={styles.statsLabel}>BLOCKED</span>
      </div>
      <div className={styles.statsItem}>
        <span className={`${styles.statsValue} ${styles.colorCompleted}`}>{counts.completed || 0}</span>
        <span className={styles.statsLabel}>DONE</span>
      </div>
      <div className={`${styles.statsItem} ${styles.statsProgress}`}>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${completedPct}%` }} />
        </div>
        <span className={styles.statsLabel}>{completedPct}% COMPLETE</span>
      </div>
    </div>
  );
}

// ─── Add-task form ────────────────────────────────────────────────────────────

function AddTaskForm({ onAdd }: { onAdd: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    priority: "medium" as Todo["priority"],
    assigned_agent: "",
  });

  const submit = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    await supabase.from("todos").insert({
      title: form.title.trim(),
      priority: form.priority,
      assigned_agent: form.assigned_agent.trim() || null,
      status: "pending",
    });
    setSaving(false);
    setForm({ title: "", priority: "medium", assigned_agent: "" });
    setOpen(false);
    onAdd();
  };

  if (!open)
    return (
      <button className={styles.addBtn} onClick={() => setOpen(true)}>
        <span>+</span> NEW TASK
      </button>
    );

  return (
    <div className={styles.addForm}>
      <input
        className={styles.input}
        placeholder="Task title..."
        value={form.title}
        onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        autoFocus
      />
      <div className={styles.addFormRow}>
        <select
          className={styles.select}
          value={form.priority}
          onChange={(e) =>
            setForm((f) => ({ ...f, priority: e.target.value as Todo["priority"] }))
          }
        >
          <option value="low">LOW</option>
          <option value="medium">MEDIUM</option>
          <option value="high">HIGH</option>
          <option value="critical">CRITICAL</option>
        </select>
        <input
          className={styles.input}
          placeholder="Assigned agent (optional)"
          value={form.assigned_agent}
          onChange={(e) => setForm((f) => ({ ...f, assigned_agent: e.target.value }))}
        />
      </div>
      <div className={styles.addFormActions}>
        <button className={styles.cancelBtn} onClick={() => setOpen(false)}>CANCEL</button>
        <button className={styles.saveBtn} onClick={submit} disabled={saving}>
          {saving ? "SAVING..." : "CREATE TASK"}
        </button>
      </div>
    </div>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

export default function TodoDashboard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [connected, setConnected] = useState(false);
  const [clock, setClock] = useState("");
  const [filter, setFilter] = useState<TodoStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [lastEvent, setLastEvent] = useState<string | null>(null);
  const flashTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Live clock
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-US", { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Flash animation on row update
  const triggerFlash = useCallback((id: string) => {
    setFlash((f) => new Set(f).add(id));
    if (flashTimers.current.has(id)) clearTimeout(flashTimers.current.get(id));
    const t = setTimeout(() => {
      setFlash((f) => { const s = new Set(f); s.delete(id); return s; });
    }, 1200);
    flashTimers.current.set(id, t);
  }, []);

  // Initial fetch
  useEffect(() => {
    const fetchTodos = async () => {
      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) { setError(error.message); setLoading(false); return; }
      setTodos(data as Todo[]);
      setLoading(false);
    };
    fetchTodos();
  }, []);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("todos-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "todos" },
        (payload) => {
          const { eventType, new: newRow, old: oldRow } = payload;

          if (eventType === "INSERT") {
            const todo = newRow as Todo;
            setTodos((prev) => [todo, ...prev]);
            triggerFlash(todo.id);
            setLastEvent(`↑ INSERT · ${todo.title.slice(0, 30)}`);
          } else if (eventType === "UPDATE") {
            const todo = newRow as Todo;
            setTodos((prev) =>
              prev.map((t) => (t.id === todo.id ? todo : t))
            );
            triggerFlash(todo.id);
            setLastEvent(`↻ UPDATE · ${todo.title.slice(0, 30)}`);
          } else if (eventType === "DELETE") {
            const id = (oldRow as Todo).id;
            setTodos((prev) => prev.filter((t) => t.id !== id));
            setLastEvent(`✕ DELETE · ${(oldRow as Todo).title?.slice(0, 30)}`);
          }
        }
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => { supabase.removeChannel(channel); };
  }, [triggerFlash]);

  // Update status from dropdown
  const updateStatus = useCallback(async (id: string, status: TodoStatus) => {
    const { error } = await supabase
      .from("todos")
      .update({ status })
      .eq("id", id);
    if (error) setError(error.message);
  }, []);

  // Delete task
  const deleteTask = useCallback(async (id: string) => {
    await supabase.from("todos").delete().eq("id", id);
  }, []);

  // Filtered + sorted
  const visible = todos
    .filter((t) => (filter === "all" ? true : t.status === filter))
    .filter(
      (t) =>
        !search ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.assigned_agent ?? "").toLowerCase().includes(search.toLowerCase())
    )
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
    );

  return (
    <div className={styles.root}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>
            <span className={styles.logoAccent}>OPS</span>
            <span className={styles.logoDivider}>//</span>
            <span>TASK MONITOR</span>
          </div>
          <div className={styles.clock}>{clock}</div>
        </div>
        <div className={styles.headerRight}>
          {lastEvent && (
            <span className={styles.lastEvent}>{lastEvent}</span>
          )}
          <div className={`${styles.connectionDot} ${connected ? styles.connected : ""}`} />
          <span className={styles.connectionLabel}>
            {connected ? "LIVE" : "CONNECTING..."}
          </span>
        </div>
      </header>

      <main className={styles.main}>
        {/* ── Stats ── */}
        <StatsBar todos={todos} />

        {/* ── Toolbar ── */}
        <div className={styles.toolbar}>
          <div className={styles.filterGroup}>
            {(["all", "in_progress", "blocked", "pending", "completed"] as const).map((f) => (
              <button
                key={f}
                className={`${styles.filterBtn} ${filter === f ? styles.filterActive : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "ALL" : f.replace("_", " ").toUpperCase()}
              </button>
            ))}
          </div>
          <div className={styles.searchWrap}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <circle cx="5.5" cy="5.5" r="4.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M9 9l3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <input
              className={styles.searchInput}
              placeholder="Search tasks or agents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <AddTaskForm onAdd={() => {}} />
        </div>

        {/* ── Table ── */}
        {loading ? (
          <div className={styles.loader}>
            <span className={styles.loaderSpinner} />
            <span>INITIALIZING...</span>
          </div>
        ) : error ? (
          <div className={styles.errorBanner}>
            <strong>ERROR:</strong> {error}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>TASK</th>
                  <th>STATUS</th>
                  <th>PRIORITY</th>
                  <th>AGENT</th>
                  <th>UPDATED</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles.emptyCell}>
                      NO TASKS MATCH CURRENT FILTERS
                    </td>
                  </tr>
                ) : (
                  visible.map((todo, i) => (
                    <tr
                      key={todo.id}
                      className={`${styles.row} ${flash.has(todo.id) ? styles.rowFlash : ""}`}
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <td className={styles.titleCell}>
                        <span className={todo.status === "completed" ? styles.strikethrough : ""}>
                          {todo.title}
                        </span>
                      </td>
                      <td>
                        <StatusSelector
                          current={todo.status}
                          todoId={todo.id}
                          onUpdate={updateStatus}
                        />
                      </td>
                      <td>
                        <PriorityTag priority={todo.priority} />
                      </td>
                      <td className={styles.agentCell}>
                        {todo.assigned_agent ? (
                          <span className={styles.agentTag}>{todo.assigned_agent}</span>
                        ) : (
                          <span className={styles.dim}>—</span>
                        )}
                      </td>
                      <td className={styles.timeCell}>
                        <span className={styles.timeDate}>{fmtDate(todo.updated_at)}</span>
                        <span className={styles.timeClock}>{fmtTime(todo.updated_at)}</span>
                      </td>
                      <td>
                        <button
                          className={styles.deleteBtn}
                          onClick={() => deleteTask(todo.id)}
                          title="Delete task"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Footer ── */}
        <footer className={styles.footer}>
          <span>SUPABASE REALTIME · WEBSOCKET</span>
          <span>{visible.length} / {todos.length} TASKS VISIBLE</span>
        </footer>
      </main>
    </div>
  );
}
