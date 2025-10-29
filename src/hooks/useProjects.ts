'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

type Project = { id: string; name: string; colorHex?: string; companyId?: string | null };

export function useProjects(companyId?: string | null) {
  return useQuery({
    queryKey: ['projects', companyId],
    queryFn: async () => {
      const params = companyId ? `?companyId=${companyId}` : '';
      const res = await fetch(`/api/projects${params}`);
      if (!res.ok) throw new Error('Failed to fetch projects');
      const data = await res.json();
      return data.projects as Project[];
    },
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { name: string; companyId?: string | null; colorHex?: string }) => {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create project');
      const result = await res.json();
      return result.project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

