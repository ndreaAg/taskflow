import { PRIORITY_LABELS, TASK_PRIORITIES, type TaskPriority } from '../types/task';

interface FiltersProps {
  search: string;
  priority: TaskPriority | '';
  onSearchChange: (value: string) => void;
  onPriorityChange: (value: TaskPriority | '') => void;
}

/** Controlled inputs: the parent owns the values, this component only displays them. */
export function Filters({ search, priority, onSearchChange, onPriorityChange }: FiltersProps) {
  return (
    <div className="filters" role="search">
      <input
        type="search"
        placeholder="Search by title…"
        aria-label="Search tasks by title"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        aria-label="Filter by priority"
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value as TaskPriority | '')}
      >
        <option value="">All priorities</option>
        {TASK_PRIORITIES.map((p) => (
          <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
        ))}
      </select>
    </div>
  );
}
