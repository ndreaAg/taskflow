import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Task } from '../types/task';
import { isOverdue, TaskCard } from './TaskCard';

const task: Task = {
  id: 7,
  title: 'Write README',
  description: 'Explain how to run the project',
  status: 'TODO',
  priority: 'HIGH',
  dueDate: '2020-01-01',
  createdAt: '2020-01-01T00:00:00Z',
  updatedAt: '2020-01-01T00:00:00Z',
};

describe('TaskCard', () => {
  it('marks past due dates as overdue, except for finished tasks', () => {
    const today = new Date('2024-06-01');
    expect(isOverdue(task, today)).toBe(true);
    expect(isOverdue({ ...task, status: 'DONE' }, today)).toBe(false);
    expect(isOverdue({ ...task, dueDate: null }, today)).toBe(false);
  });

  it('moves the task with the keyboard-accessible select', async () => {
    const onMove = vi.fn();
    render(<TaskCard task={task} onEdit={vi.fn()} onDelete={vi.fn()} onMove={onMove} />);

    await userEvent.selectOptions(screen.getByLabelText('Move "Write README"'), 'DONE');

    expect(onMove).toHaveBeenCalledWith(7, 'DONE');
  });
});
