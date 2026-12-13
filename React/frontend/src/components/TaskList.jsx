import TaskItem from './TaskItem';

export default function TaskList({ tasks, hasTasks, onUpdate, onDelete }) {
  if (!hasTasks) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          ✓
        </div>
        <h4>No tasks yet</h4>
        <p>Add your first task above and it will appear here.</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          ?
        </div>
        <h4>No matching tasks</h4>
        <p>Try another filter or a different search term.</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
