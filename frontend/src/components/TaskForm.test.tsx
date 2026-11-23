import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskForm } from './TaskForm';

describe('TaskForm', () => {
  it('shows a validation error and does not submit an empty title', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Title is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits clean values', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Title'), 'Prepare interview');
    await userEvent.selectOptions(screen.getByLabelText('Priority'), 'HIGH');
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Prepare interview',
      description: null,
      status: 'TODO',
      priority: 'HIGH',
      dueDate: null,
    });
  });

  it('shows errors sent by the server', () => {
    render(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} serverErrors={{ title: 'Title already exists' }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Title already exists');
  });
});
