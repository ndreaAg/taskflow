import { useState } from 'react';
import { STATUS_LABELS, type Task, type TaskStatus } from '../types/task';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (id: number, status: TaskStatus) => void;
}

export function Column({ status, tasks, onEdit, onDelete, onMove }: ColumnProps) {
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      className={isOver ? 'column drop-target' : 'column'}
      aria-labelledby={`col-${status}`}
      onDragOver={(e) => {
        e.preventDefault(); // required to allow dropping
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        setIsOver(false);
        const id = Number(e.dataTransfer.getData('text/plain'));
        const task = tasks.find((t) => t.id === id);
        if (id && !task) onMove(id, status); // ignore drops in the same column
      }}
    >
      <h2 id={`col-${status}`}>
        {STATUS_LABELS[status]} <span className="count">{tasks.length}</span>
      </h2>
      {tasks.length === 0 ? (
        <p className="empty">No tasks here</p>
      ) : (
        tasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onMove={onMove} />
        ))
      )}
    </section>
  );
}
