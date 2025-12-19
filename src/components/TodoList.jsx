import { useEffect, useMemo, useState } from "react";
import "./TodoList.css";

/* ---------------- Day 13: Custom Hook (useLocalStorage) ---------------- */
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  }, [key, value]);

  return [value, setValue];
}

/* ---------------------------- Main Component --------------------------- */
export default function TodoList() {
  const [todos, setTodos] = useLocalStorage("todos_v1", []);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed

  // For "update task" mode
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const addTodo = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;

    const newTodo = {
      id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
      text: t,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTodos((prev) => [newTodo, ...prev]);
    setText("");
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const saveEdit = (id) => {
    const t = editingText.trim();
    if (!t) return;

    setTodos((prev) => prev.map((x) => (x.id === id ? { ...x, text: t } : x)));
    cancelEdit();
  };

  const toggleCompleted = (id) => {
    setTodos((prev) =>
      prev.map((x) => (x.id === id ? { ...x, completed: !x.completed } : x))
    );
  };

  // Confirmation popup before delete
  const deleteTodo = (id) => {
    const todo = todos.find((t) => t.id === id);
    const label = todo ? `"${todo.text}"` : "this task";
    const ok = window.confirm(`Are you sure you want to delete ${label}?`);
    if (!ok) return;

    setTodos((prev) => prev.filter((x) => x.id !== id));
    if (editingId === id) cancelEdit();
  };

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  const counts = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    return { total, active, completed };
  }, [todos]);

  return (
    <div className="todoPage">
      <div className="todoCard">
        <header className="header">
          <div>
            <h2 className="title">Todo List Application</h2>
            <p className="meta">
              Total: <span className="pill">{counts.total}</span> • Active:{" "}
              <span className="pill">{counts.active}</span> • Completed:{" "}
              <span className="pill">{counts.completed}</span>
            </p>
          </div>
        </header>

        {/* Add Task (Day 6: State Management) */}
        <form className="form" onSubmit={addTodo}>
          <input
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a task and press Add"
          />
          <button className="btn" type="submit" disabled={!text.trim()}>
            Add
          </button>
        </form>

        {/* Filter (Day 5: List Rendering with Filter) */}
        <div className="filters">
          <button
            type="button"
            className={`chip ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            type="button"
            className={`chip ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
          >
            Active
          </button>
          <button
            type="button"
            className={`chip ${filter === "completed" ? "active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>

        {/* List Rendering + Conditional Rendering */}
        {filteredTodos.length === 0 ? (
          <p className="empty">
            {filter === "all"
              ? "No tasks yet. Add one above."
              : `No ${filter} tasks found.`}
          </p>
        ) : (
          <ul className="list">
            {filteredTodos.map((todo) => (
              <li className="item" key={todo.id}>
                <label className="left">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleCompleted(todo.id)}
                  />
                  {editingId === todo.id ? (
                    <input
                      className="editInput"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      placeholder="Edit task..."
                    />
                  ) : (
                    <span className={`text ${todo.completed ? "done" : ""}`}>
                      {todo.text}
                    </span>
                  )}
                </label>

                <div className="actions">
                  {editingId === todo.id ? (
                    <>
                      <button
                        type="button"
                        className="btn btnSecondary"
                        onClick={() => saveEdit(todo.id)}
                        disabled={!editingText.trim()}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn btnGhost"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btnSecondary"
                        onClick={() => startEdit(todo)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btnDanger"
                        onClick={() => deleteTodo(todo.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="hint">
          * Tasks are saved automatically using <b>localStorage</b>.
        </p>
      </div>
    </div>
  );
}
