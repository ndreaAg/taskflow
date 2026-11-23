import { useCallback, useMemo, useState } from 'react';
import { ApiError } from './api/client';
import { Column } from './components/Column';
import { Filters } from './components/Filters';
import { Modal } from './components/Modal';
import { StatsBar } from './components/StatsBar';
import { TaskForm } from './components/TaskForm';
import { useDebounce } from './hooks/useDebounce';
import { useChangeStatus, useDeleteTask, useSaveTask, useTasks } from './hooks/useTasks';
import { TASK_STATUSES, type Task, type TaskInput, type TaskPriority, type TaskStatus } from './types/task';

type Editing = { mode: 'create' } | { mode: 'edit'; task: Task } | null;

export default function App() {
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [editing, setEditing] = useState<Editing>(null);

  const debouncedSearch = useDebounce(search, 300);
  const filters = useMemo(
    () => ({ search: debouncedSearch || undefined, priority: priority || undefined }),
    [debouncedSearch, priority],
  );

  const { data, isLoading, isError, error, refetch } = useTasks(filters);
  const saveTask = useSaveTask();
  const deleteTask = useDeleteTask();
  const changeStatus = useChangeStatus();

  // Group once per data change instead of filtering three times on every render.
  const columns = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };
    data?.content.forEach((task) => grouped[task.status].push(task));
    return grouped;
  }, [data]);

  // Stable callbacks so the memoized cards do not re-render without a reason.
  const { mutate: moveTask } = changeStatus;
  const { mutate: removeTask } = deleteTask;
  const handleMove = useCallback((id: number, status: TaskStatus) => moveTask({ id, status }), [moveTask]);
  const handleEdit = useCallback((task: Task) => setEditing({ mode: 'edit', task }), []);
  const handleDelete = useCallback(
    (task: Task) => {
      if (window.confirm(`Delete "${task.title}"?`)) removeTask(task.id);
    },
    [removeTask],
  );

  const closeModal = () => {
    setEditing(null);
    saveTask.reset();
  };

  const handleSubmit = (input: TaskInput) => {
    const id = editing?.mode === 'edit' ? editing.task.id : undefined;
    saveTask.mutate({ id, input }, { onSuccess: closeModal });
  };

  const serverErrors = saveTask.error instanceof ApiError ? saveTask.error.fieldErrors : undefined;

  return (
    <div className="app">
      <header className="topbar">
        <h1>TaskFlow</h1>
        <button type="button" className="button" onClick={() => setEditing({ mode: 'create' })}>
          + New task
        </button>
      </header>

      <StatsBar />
      <Filters search={search} priority={priority} onSearchChange={setSearch} onPriorityChange={setPriority} />

      {isLoading && <p className="status-message">Loading tasks…</p>}
      {isError && (
        <div className="status-message error" role="alert">
          Could not load tasks: {error.message}{' '}
          <button type="button" className="link" onClick={() => refetch()}>Try again</button>
        </div>
      )}

      {data && (
        <main className="board">
          {TASK_STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={columns[status]}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onMove={handleMove}
            />
          ))}
        </main>
      )}

      {editing && (
        <Modal title={editing.mode === 'edit' ? 'Edit task' : 'New task'} onClose={closeModal}>
          {saveTask.error && !serverErrors && <p className="error" role="alert">{saveTask.error.message}</p>}
          <TaskForm
            task={editing.mode === 'edit' ? editing.task : undefined}
            isSaving={saveTask.isPending}
            serverErrors={serverErrors}
            onSubmit={handleSubmit}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  );
}
