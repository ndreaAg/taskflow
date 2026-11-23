import { memo } from 'react';
import { PRIORITY_LABELS, STATUS_LABELS, TASK_STATUSES, type Task, type TaskStatus } from '../types/task';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (id: number, status: TaskStatus) => void;
}

export function isOverdue(task: Task, today = new Date()): boolean {
  if (!task.dueDate || task.status === 'DONE') return false;
  return task.dueDate < today.toISOString().slice(0, 10);
}

/**
 * memo: a card only re-renders when its own task changes, not every time
 * another card moves. The parent passes stable callbacks (useCallback) for this to work.
 */
export const TaskCard = memo(function TaskCard({ task, onEdit, onDelete, onMove }: TaskCardProps) {
  const overdue = isOverdue(task);

  return (
    <article
      className="card"
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', String(task.id))}
      aria-label={task.title}
    >
      <header className="card-header">
        <span className={`badge priority-${task.priority.toLowerCase()}`}>{PRIORITY_LABELS[task.priority]}</span>
        {task.dueDate && (
          <span className={overdue ? 'due overdue' : 'due'}>{overdue ? 'Overdue · ' : ''}{task.dueDate}</span>
        )}
      </header>
      <h3>{task.title}</h3>
      {task.description && <p className="card-description">{task.description}</p>}
      <footer className="card-actions">
        {/* Keyboard and screen-reader alternative to drag and drop */}
        <select
          aria-label={`Move "${task.title}"`}
          value={task.status}
          onChange={(e) => onMove(task.id, e.target.value as TaskStatus)}
        >
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <button type="button" className="link" onClick={() => onEdit(task)}>Edit</button>
        <button type="button" className="link danger" onClick={() => onDelete(task)}>Delete</button>
      </footer>
    </article>
  );
});
