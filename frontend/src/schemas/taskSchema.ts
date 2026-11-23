import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../types/task';

/** Same rules as the backend validation, so the user sees errors before sending the form. */
export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120, 'Title must have at most 120 characters'),
  description: z.string().max(1000, 'Description must have at most 1000 characters').optional(),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  dueDate: z.string().optional(),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
