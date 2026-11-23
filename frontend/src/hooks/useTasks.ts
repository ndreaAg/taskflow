import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '../api/tasks';
import type { Page, Task, TaskFilters, TaskInput, TaskStatus } from '../types/task';

/** Query keys in one place, so invalidation always matches the queries. */
export const taskKeys = {
  all: ['tasks'] as const,
  list: (filters: TaskFilters) => ['tasks', 'list', filters] as const,
  stats: ['tasks', 'stats'] as const,
};

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: ({ signal }) => tasksApi.list(filters, signal),
    placeholderData: (previous) => previous, // keep the old list visible while a new search loads
  });
}

export function useTaskStats() {
  return useQuery({ queryKey: taskKeys.stats, queryFn: tasksApi.stats });
}

export function useSaveTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: TaskInput }) =>
      id ? tasksApi.update(id, input) : tasksApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

/**
 * Moves a card with an optimistic update: the UI changes immediately and,
 * if the API fails, it rolls back to the previous data.
 */
export function useChangeStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TaskStatus }) => tasksApi.changeStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshot = queryClient.getQueriesData<Page<Task>>({ queryKey: ['tasks', 'list'] });
      queryClient.setQueriesData<Page<Task>>({ queryKey: ['tasks', 'list'] }, (page) =>
        page && { ...page, content: page.content.map((t) => (t.id === id ? { ...t, status } : t)) },
      );
      return { snapshot };
    },
    onError: (_error, _variables, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData<Page<Task>>(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}
