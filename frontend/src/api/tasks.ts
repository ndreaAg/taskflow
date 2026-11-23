import { request } from './client';
import type { Page, Task, TaskFilters, TaskInput, TaskStats, TaskStatus } from '../types/task';

export const tasksApi = {
  list(filters: TaskFilters, signal?: AbortSignal) {
    const params = new URLSearchParams({ size: '100', sort: 'dueDate,asc' });
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.search) params.set('search', filters.search);
    return request<Page<Task>>(`/api/tasks?${params}`, { signal });
  },
  stats() {
    return request<TaskStats>('/api/tasks/stats');
  },
  create(input: TaskInput) {
    return request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(input) });
  },
  update(id: number, input: TaskInput) {
    return request<Task>(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(input) });
  },
  changeStatus(id: number, status: TaskStatus) {
    return request<Task>(`/api/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
  remove(id: number) {
    return request<void>(`/api/tasks/${id}`, { method: 'DELETE' });
  },
};
