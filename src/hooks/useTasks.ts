'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Board, TaskStatus } from '@prisma/client';

type Task = {
  id: string;
  title: string;
  description?: string | null;
  board: Board;
  status: TaskStatus;
  dueDate?: Date | null;
  startAt?: Date | null;
  endAt?: Date | null;
  place?: string | null;
  companyId?: string | null;
  projectId?: string | null;
  type?: string;
  createdById: string;
  updatedAt?: Date | null;
};

export function useTasks(
  board: Board,
  filters?: { userId?: string; q?: string; companyId?: string | null; projectId?: string | null }
) {
  return useQuery({
    queryKey: ['tasks', board, filters],
    queryFn: async () => {
      const params = new URLSearchParams({ board });
      if (filters?.userId) params.set('userId', filters.userId);
      if (filters?.q) params.set('q', filters.q);
      if (filters?.companyId) params.set('companyId', filters.companyId);
      if (filters?.projectId) params.set('projectId', filters.projectId);
      
      const res = await fetch(`/api/tasks?${params}`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      return data.tasks as Task[];
    },
  });
}

export function useTaskMutations(board: Board) {
  const queryClient = useQueryClient();
  
  const markTopPriority = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch('/api/tasks/mark-top-priority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
      });
      if (!res.ok) throw new Error('Failed to mark as top priority');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const unmarkTopPriority = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch('/api/tasks/unmark-top-priority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
      });
      if (!res.ok) throw new Error('Failed to unmark top priority');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const moveToAgenda = useMutation({
    mutationFn: async (data: { taskId: string; dueISO?: string }) => {
      const res = await fetch('/api/tasks/move-to-agenda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to move to agenda');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const chunkTasks = useMutation({
    mutationFn: async (data: { parentId: string; children: Array<{ title: string }> }) => {
      const res = await fetch('/api/tasks/chunk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to chunk tasks');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const abandonTask = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch('/api/tasks/abandon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
      });
      if (!res.ok) throw new Error('Failed to abandon task');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const setStatus = useMutation({
    mutationFn: async (data: { taskId: string; status: TaskStatus; dueISO?: string }) => {
      const res = await fetch('/api/tasks/set-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to set status');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const updateTask = useMutation({
    mutationFn: async (data: { id: string; [key: string]: any }) => {
      const res = await fetch('/api/tasks/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update task');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  return {
    markTopPriority,
    unmarkTopPriority,
    moveToAgenda,
    chunkTasks,
    abandonTask,
    setStatus,
    updateTask,
  };
}

