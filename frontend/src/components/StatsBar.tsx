import { useTaskStats } from '../hooks/useTasks';

export function StatsBar() {
  const { data } = useTaskStats();
  if (!data) return null;

  const progress = data.total === 0 ? 0 : Math.round((data.done / data.total) * 100);

  return (
    <div className="stats">
      <span>{data.total} tasks</span>
      <span>{data.inProgress} in progress</span>
      <span>{data.done} done</span>
      <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Completed">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <span>{progress}%</span>
    </div>
  );
}
