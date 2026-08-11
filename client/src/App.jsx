import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { token, method = "GET", body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("tf_token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("tf_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [draft, setDraft] = useState({ title: "", description: "", priority: "medium" });
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const visible = useMemo(
    () => (filter === "all" ? tasks : tasks.filter((t) => t.status === filter)),
    [tasks, filter]
  );

  useEffect(() => {
    if (!token) return;
    request("/tasks", { token })
      .then((d) => setTasks(d.tasks))
      .catch((e) => setError(e.message));
  }, [token]);

  function persistSession(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem("tf_token", nextToken);
    localStorage.setItem("tf_user", JSON.stringify(nextUser));
  }

  async function onAuth(e) {
    e.preventDefault();
    setError("");
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const body =
        mode === "login"
          ? { email: form.email, password: form.password }
          : form;
      const data = await request(path, { method: "POST", body });
      persistSession(data.token, data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  async function onCreate(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await request("/tasks", { token, method: "POST", body: draft });
      setTasks((prev) => [data.task, ...prev]);
      setDraft({ title: "", description: "", priority: "medium" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function setStatus(id, status) {
    const data = await request(`/tasks/${id}`, { token, method: "PATCH", body: { status } });
    setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
  }

  async function removeTask(id) {
    await request(`/tasks/${id}`, { token, method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t._id !== id));
  }

  function logout() {
    localStorage.removeItem("tf_token");
    localStorage.removeItem("tf_user");
    setToken("");
    setUser(null);
    setTasks([]);
  }

  if (!token) {
    return (
      <div className="app">
        <h1>MERN Taskflow</h1>
        <p className="muted">JWT auth · Express · MongoDB · React</p>
        <form className="panel" onSubmit={onAuth}>
          <div className="row" style={{ marginBottom: "0.75rem" }}>
            <button type="button" className={mode === "login" ? "" : "ghost"} onClick={() => setMode("login")}>
              Login
            </button>
            <button type="button" className={mode === "register" ? "" : "ghost"} onClick={() => setMode("register")}>
              Register
            </button>
          </div>
          {mode === "register" && (
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "0.5rem" }}
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            style={{ width: "100%", marginBottom: "0.5rem" }}
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            style={{ width: "100%", marginBottom: "0.75rem" }}
          />
          <button type="submit">{mode === "login" ? "Sign in" : "Create account"}</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1>MERN Taskflow</h1>
          <p className="muted">Signed in as {user?.name}</p>
        </div>
        <button className="ghost" onClick={logout}>
          Sign out
        </button>
      </div>

      <form className="panel" onSubmit={onCreate}>
        <div className="row">
          <input
            placeholder="Task title"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            required
            style={{ flex: 1, minWidth: 200 }}
          />
          <select
            value={draft.priority}
            onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button type="submit">Add</button>
        </div>
        <textarea
          placeholder="Description (optional)"
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          rows={2}
          style={{ width: "100%", marginTop: "0.5rem" }}
        />
      </form>

      <div className="row" style={{ marginTop: "1rem" }}>
        {["all", "todo", "in_progress", "done"].map((f) => (
          <button key={f} type="button" className={filter === f ? "" : "ghost"} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="panel">
        {visible.map((task) => (
          <div className="task" key={task._id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>{task.title}</strong>
              <span className="badge">{task.priority}</span>
            </div>
            {task.description && <p className="muted">{task.description}</p>}
            <div className="row">
              <select value={task.status} onChange={(e) => setStatus(task._id, e.target.value)}>
                <option value="todo">todo</option>
                <option value="in_progress">in_progress</option>
                <option value="done">done</option>
              </select>
              <button className="ghost" type="button" onClick={() => removeTask(task._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 && <p className="muted">No tasks yet.</p>}
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
