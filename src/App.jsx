import { useEffect, useState } from "react";
import {
  SunMedium,
  MoonStar,
  CheckCircle2,
  Circle,
  Trash2,
  Edit3,
  ListTodo,
  Filter,
  Sparkles,
} from "lucide-react";

const STORAGE_KEY = "todo-app-tasks";
const THEME_KEY = "todo-app-theme";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState("all"); // 'all' | 'active' | 'completed'
  const [theme, setTheme] = useState("light"); // 'light' | 'dark'

  // Load tasks and theme from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch {
        console.error("Failed to parse tasks from localStorage");
      }
    }

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  // Apply and save theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;

    const task = {
      id: Date.now().toString(),
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [task, ...prev]);
    setNewTask("");
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const editTask = (id, newText) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, text: newText } : task
      )
    );
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true; // 'all'
  });

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title-block">
          <div className="app-title-row">
            <ListTodo className="app-icon" size={22} />
            <h1>TaskFlow</h1>
          </div>
          <p className="app-label">Minimal • Focused • Local‑first</p>
        </div>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <MoonStar size={18} />
          ) : (
            <SunMedium size={18} />
          )}
        </button>
      </header>

      <p className="app-subtitle">
        <Sparkles size={16} className="subtitle-icon" />
        Capture your day, organize your thoughts, and keep your to‑dos in one
        clean place.
      </p>

      {/* Add Task */}
      <form onSubmit={handleAddTask} className="add-task-form glass">
        <input
          type="text"
          placeholder="Type a task and hit Enter…"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button type="submit" disabled={!newTask.trim()}>
          Add task
        </button>
      </form>

      {/* Filters + Summary */}
      <section className="toolbar">
        <div className="filters">
          <span className="filters-label">
            <Filter size={14} />
          </span>
          <FilterButton
            label="All"
            isActive={filter === "all"}
            onClick={() => setFilter("all")}
          />
          <FilterButton
            label="Active"
            isActive={filter === "active"}
            onClick={() => setFilter("active")}
          />
          <FilterButton
            label="Completed"
            isActive={filter === "completed"}
            onClick={() => setFilter("completed")}
          />
        </div>

        <div className="toolbar-right">
          <p className="summary">
            <span>
              <Circle size={12} className="summary-dot active-dot" />
              {activeCount} active
            </span>
            <span>
              <CheckCircle2 size={12} className="summary-dot done-dot" />
              {completedCount} done
            </span>
          </p>
          {completedCount > 0 && (
            <button
              type="button"
              className="clear-completed"
              onClick={clearCompleted}
            >
              <Trash2 size={14} />
              Clear completed
            </button>
          )}
        </div>
      </section>

      {/* Task List */}
      <div className="tasks-card glass">
        <TaskList
          tasks={filteredTasks}
          filter={filter}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={editTask}
        />
      </div>

      <footer className="app-footer">
        <span>Built with React · Saved privately in your browser</span>
      </footer>
    </div>
  );
}

function FilterButton({ label, isActive, onClick }) {
  return (
    <button
      className={`filter-button ${isActive ? "active" : ""}`}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  );
}

function TaskList({ tasks, filter, onToggle, onDelete, onEdit }) {
  if (tasks.length === 0) {
    let message = "No tasks yet. Add something to get started.";
    if (filter === "active") message = "No active tasks. Take a breather.";
    if (filter === "completed") message = "No completed tasks yet. You got this.";

    return (
      <div className="empty-state">
        <p className="empty">{message}</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}

function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);

  const handleSubmitEdit = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onEdit(task.id, trimmed);
    setIsEditing(false);
  };

  return (
    <li className={`task-item ${task.completed ? "completed" : ""}`}>
      <button
        type="button"
        className="checkbox"
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.completed ? (
          <CheckCircle2 size={18} className="checkbox-icon" />
        ) : (
          <Circle size={18} className="checkbox-icon" />
        )}
      </button>

      {isEditing ? (
        <form onSubmit={handleSubmitEdit} className="edit-form">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
          />
          <div className="edit-actions">
            <button type="submit">Save</button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setDraft(task.text);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <span className="task-text">{task.text}</span>
          <div className="actions">
            <button
              type="button"
              className="icon-button"
              onClick={() => setIsEditing(true)}
              aria-label="Edit task"
            >
              <Edit3 size={14} />
              <span className="icon-button-label">Edit</span>
            </button>
            <button
              type="button"
              className="icon-button danger"
              onClick={() => onDelete(task.id)}
              aria-label="Delete task"
            >
              <Trash2 size={14} />
              <span className="icon-button-label">Delete</span>
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default App;