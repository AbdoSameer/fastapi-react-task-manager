import { useState } from 'react';

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || saving) return;

    setSaving(true);
    setMessage('');
    setError('');

    try {
      const task = await onCreate({
        title: cleanTitle,
        description: description.trim() || null,
      });
      setTitle('');
      setDescription('');
      setMessage(`"${task.title}" was added.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="task-title">Task title</label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs to be done?"
          maxLength={200}
          autoComplete="off"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="task-description">
          Description <span className="optional">Optional</span>
        </label>
        <textarea
          id="task-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add a few details about this task..."
          maxLength={1000}
          rows={3}
        />
      </div>

      <div className="form-actions">
        <p className={`form-message ${error ? 'is-error' : ''}`} role="status">
          {error || message}
        </p>
        <button
          className="btn btn-primary"
          type="submit"
          disabled={saving || !title.trim()}
        >
          {saving ? 'Adding task...' : 'Add task'}
        </button>
      </div>
    </form>
  );
}
