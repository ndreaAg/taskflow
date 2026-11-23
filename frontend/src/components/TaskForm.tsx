import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { taskSchema, type TaskFormValues } from '../schemas/taskSchema';
import { PRIORITY_LABELS, STATUS_LABELS, TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskInput } from '../types/task';

interface TaskFormProps {
  task?: Task;
  isSaving?: boolean;
  serverErrors?: Record<string, string>;
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
}

export function TaskForm({ task, isSaving = false, serverErrors = {}, onSubmit, onCancel }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'TODO',
      priority: task?.priority ?? 'MEDIUM',
      dueDate: task?.dueDate ?? '',
    },
  });

  const submit = (values: TaskFormValues) =>
    onSubmit({
      ...values,
      description: values.description || null,
      dueDate: values.dueDate || null,
    });

  const errorFor = (field: keyof TaskFormValues) => errors[field]?.message ?? serverErrors[field];

  return (
    <form className="form" onSubmit={handleSubmit(submit)} noValidate>
      <label>
        Title
        <input {...register('title')} aria-invalid={!!errorFor('title')} autoFocus />
      </label>
      {errorFor('title') && <p className="error" role="alert">{errorFor('title')}</p>}

      <label>
        Description
        <textarea rows={3} {...register('description')} />
      </label>
      {errorFor('description') && <p className="error" role="alert">{errorFor('description')}</p>}

      <div className="form-row">
        <label>
          Status
          <select {...register('status')}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select {...register('priority')}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input type="date" {...register('dueDate')} />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button" disabled={isSaving}>
          {isSaving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
