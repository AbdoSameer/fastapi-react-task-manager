import { useEffect, useMemo, useState } from 'react';
import { taskApi } from './api/tasks';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './App.css';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

async function fetchOverview() {
  const [health, data] = await Promise.all([taskApi.health(), taskApi.list()]);
  return { health, data };
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let cancelled = false;

    fetchOverview()
      .then(({ health, data }) => {
        if (cancelled) return;
        setApiStatus(health.status === 'ok' ? 'online' : 'offline');
        setTasks(data);
        setError('');
      })
      .catch((requestError) => {
        if (cancelled) return;
        setApiStatus('offline');
        setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function reload() {
    setLoading(true);
    try {
      const { health, data } = await fetchOverview();
      setApiStatus(health.status === 'ok' ? 'online' : 'offline');
      setTasks(data);
      setError('');
    } catch (requestError) {
      setApiStatus('offline');
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'completed' ? task.completed : !task.completed);
      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.description ?? '').toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    return {
      total: tasks.length,
      active: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  async function handleCreate(values) {
    const task = await taskApi.create(values);
    setTasks((current) => [task, ...current]);
    setError('');
    return task;
  }

  async function handleUpdate(id, changes) {
    const updated = await taskApi.update(id, changes);
    setTasks((current) =>
      current.map((task) => (task.id === id ? updated : task)),
    );
    return updated;
  }

  async function handleDelete(id) {
    await taskApi.remove(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function filterCount(value) {
    if (value === 'active') return stats.active;
    if (value === 'completed') return stats.completed;
    return stats.total;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          <div>
            <h1>Task Manager</h1>
            <p>FastAPI · React · SQL Server</p>
          </div>
        </div>

        <button
          className={`status status-${apiStatus}`}
          type="button"
          onClick={reload}
          title="Check the API connection"
        >
          <span className="status-dot" aria-hidden="true" />
          {apiStatus === 'online' && 'API connected'}
          {apiStatus === 'checking' && 'Checking API'}
          {apiStatus === 'offline' && 'API offline · retry'}
        </button>
      </header>

      <main className="layout">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Learning project</p>
            <h2>Keep your work in motion.</h2>
            <p>
              Create tasks, mark them complete, and edit the details. Every
              change is saved to a local SQL Server database.
            </p>
          </div>

          <dl className="stats">
            <div className="stat">
              <dt>Total</dt>
              <dd>{stats.total}</dd>
            </div>
            <div className="stat">
              <dt>Active</dt>
              <dd>{stats.active}</dd>
            </div>
            <div className="stat">
              <dt>Done</dt>
              <dd>{stats.completed}</dd>
            </div>
          </dl>
        </section>

        {error && (
          <div className="banner" role="alert">
            <div>
              <strong>Could not load your tasks.</strong>
              <p>{error}</p>
            </div>
            <button className="btn btn-ghost btn-small" type="button" onClick={reload}>
              Try again
            </button>
          </div>
        )}

        <section className="panel">
          <div className="panel-heading">
            <h3>Add a task</h3>
            <p>Give it a clear title. A short description is optional.</p>
          </div>
          <TaskForm onCreate={handleCreate} />
        </section>

        <section className="panel" aria-busy={loading}>
          <div className="toolbar">
            <div className="tabs" aria-label="Filter tasks">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  className={`tab ${filter === item.value ? 'is-active' : ''}`}
                  type="button"
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                  <span className="tab-count">{filterCount(item.value)}</span>
                </button>
              ))}
            </div>

            <label className="search">
              <span className="visually-hidden">Search tasks</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
              />
            </label>
          </div>

          {loading ? (
            <p className="loading-state">Loading tasks...</p>
          ) : (
            <TaskList
              tasks={visibleTasks}
              hasTasks={tasks.length > 0}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          )}
        </section>
      </main>

      <footer className="footer">
        <span>Full-stack practice with FastAPI, React, and SQL Server.</span>
        <span>Local development environment</span>
      </footer>
    </div>
  );
}
