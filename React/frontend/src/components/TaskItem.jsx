import { useState } from 'react';

const dateFormatter = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function formatDate(value) {
  return dateFormatter.format(new Date(value));
}

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDescription, setDraftDescription] = useState(task.description ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function startEditing() {
    setDraftTitle(task.title);
    setDraftDescription(task.description ?? '');
    setError('');
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setError('');
  }

  async function saveChanges(event) {
    event.preventDefault();
    const cleanTitle = draftTitle.trim();
    if (!cleanTitle || busy) return;

    const saved = await run(() =>
      onUpdate(task.id, {
        title: cleanTitle,
        description: draftDescription.trim() || null,
      }),
    );

    if (saved) {
      setEditing(false);
    }
  }

  async function toggleCompleted() {
    await run(() => onUpdate(task.id, { completed: !task.completed }));
  }

  async function deleteTask() {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) return;
    await run(() => onDelete(task.id));
  }

  if (editing) {
    return (
      <li className="task is-editing">
        <form className="task-edit" onSubmit={saveChanges}>
          <div className="field">
            <label htmlFor={`edit-title-${task.id}`}>Task title</label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              maxLength={200}
              autoFocus
              required
            />
          </div>
          <div className="field">
            <label htmlFor={`edit-description-${task.id}`}>
              Description <span className="optional">Optional</span>
            </label>
            <textarea
              id={`edit-description-${task.id}`}
              value={draftDescription}
              onChange={(event) => setDraftDescription(event.target.value)}
              maxLength={1000}
              rows={3}
            />
          </div>
          {error && (
            <p className="inline-error" role="alert">
              {error}
            </p>
          )}
          <div className="edit-actions">
            <button
              className="btn btn-primary btn-small"
              type="submit"
              disabled={busy || !draftTitle.trim()}
            >
              {busy ? 'Saving...' : 'Save changes'}
            </button>
            <button
              className="btn btn-ghost btn-small"
              type="button"
              onClick={cancelEditing}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task ${task.completed ? 'is-completed' : ''}`}>
      <label className="check">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={toggleCompleted}
          disabled={busy}
          aria-label={`Mark "${task.title}" as ${
            task.completed ? 'active' : 'completed'
          }`}
        />
      </label>

      <div className="task-body">
        <h4>{task.title}</h4>
        {task.description && <p>{task.description}</p>}
        <div className="task-meta">
          <span>{formatDate(task.created_at)}</span>
          <span className={`pill ${task.completed ? 'pill-done' : 'pill-open'}`}>
            {task.completed ? 'Completed' : 'Active'}
          </span>
        </div>
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="task-actions">
        <button
          className="btn btn-ghost btn-small"
          type="button"
          onClick={startEditing}
          disabled={busy}
        >
          Edit
        </button>
        <button
          className="btn btn-danger btn-small"
          type="button"
          onClick={deleteTask}
          disabled={busy}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
