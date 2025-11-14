/**
 * TaskItem - Display component for a single task
 * 
 * Features:
 * - Shows task title, description, and metadata
 * - Status badge with color coding
 * - Quick status change dropdown
 * - Delete button
 * - Formatted dates
 */

import { Task, TaskStatus } from '../types';

interface TaskItemProps {
  task: Task;
  onUpdateStatus: (taskId: number, newStatus: TaskStatus) => Promise<void>;
  onDelete: (taskId: number) => Promise<void>;
}

function TaskItem({ task, onUpdateStatus, onDelete }: TaskItemProps) {
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as TaskStatus;
    onUpdateStatus(task.id, newStatus);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING:
        return 'Pending';
      case TaskStatus.IN_PROGRESS:
        return 'In Progress';
      case TaskStatus.DONE:
        return 'Done';
      default:
        return status;
    }
  };

  return (
    <div className="task-item">
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-actions">
          <button
            onClick={() => onDelete(task.id)}
            className="btn btn-danger"
            title="Delete task"
          >
            Delete
          </button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        <div>
          <label htmlFor={`status-${task.id}`} style={{ marginRight: '0.5rem', fontSize: '0.875rem' }}>
            Status:
          </label>
          <select
            id={`status-${task.id}`}
            value={task.status}
            onChange={handleStatusChange}
            className="form-select"
            style={{ display: 'inline-block', width: 'auto', padding: '0.25rem 0.5rem' }}
          >
            <option value={TaskStatus.PENDING}>Pending</option>
            <option value={TaskStatus.IN_PROGRESS}>In Progress</option>
            <option value={TaskStatus.DONE}>Done</option>
          </select>
        </div>

        <span className={`task-status ${task.status}`}>
          {getStatusLabel(task.status)}
        </span>

        <span>Created: {formatDate(task.createdAt)}</span>
      </div>
    </div>
  );
}

export default TaskItem;

