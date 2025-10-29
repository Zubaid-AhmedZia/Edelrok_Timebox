'use client';
import { useState } from 'react';
import { Board } from '@prisma/client';
import { MAX_TOP_PRIORITIES } from '../config';
import { useTasks, useTaskMutations } from '@/hooks/useTasks';
import SectionCard from './SectionCard';

type Task = { id: string; title: string; description?: string | null };

export default function TopPriorities({ userId }: { userId: string }) {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const viewedUserId = params?.get('userId') || undefined;

  const { data: items = [], isLoading } = useTasks(Board.TOP_PRIORITY, { userId: viewedUserId });
  const { unmarkTopPriority, moveToAgenda, chunkTasks, abandonTask } = useTaskMutations(Board.TOP_PRIORITY);

  const handleMoveToAgenda = (id: string) => {
    const dueISO = prompt('Set date/time (ISO, e.g., 2025-10-31T09:00) or leave blank');
    moveToAgenda.mutate({ taskId: id, dueISO: dueISO || undefined }, {
      onError: (err) => alert(err.message),
    });
  };

  const handleChunk = (id: string) => {
    const raw = prompt('Enter sub‑tasks (one per line)');
    if (!raw) return;
    const children = raw.split('\n').map(t => ({ title: t.trim() })).filter(c => c.title);
    if (!children.length) return;
    chunkTasks.mutate({ parentId: id, children }, {
      onError: (err) => alert(err.message),
    });
  };

  const handleAbandon = (id: string) => {
    if (!confirm('Abandon this item?')) return;
    abandonTask.mutate(id, {
      onError: (err) => alert(err.message),
    });
  };

  const handleUnmark = (id: string) => {
    unmarkTopPriority.mutate(id, {
      onError: (err) => alert(err.message),
    });
  };

  return (
    <SectionCard
      title={<span className="text-green-700">Top Priorities</span>}
      right={
        <div className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
          {items.length} / {MAX_TOP_PRIORITIES}
        </div>
      }
    >
      {isLoading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-sm text-gray-500">No items yet. Promote from Brain Dump.</div>
      ) : (
        <ul className="space-y-2 max-h-96 overflow-y-auto">
          {items.map((t, idx) => (
            <li key={t.id} className="p-3 border rounded-lg hover:bg-green-50 transition-colors bg-gradient-to-r from-green-50 to-white">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-green-600 font-bold">#{idx + 1}</span>
                    <span className="font-medium text-sm">{t.title}</span>
                  </div>
                  {t.description && <div className="text-xs text-gray-500 mt-1">{t.description}</div>}
                </div>
                <div className="flex gap-1 flex-wrap">
                  <button className="btn btn-xs bg-blue-600 hover:bg-blue-700 text-white" onClick={() => handleMoveToAgenda(t.id)} title="Move to Agenda">
                    📅
                  </button>
                  <button className="btn btn-xs bg-purple-600 hover:bg-purple-700 text-white" onClick={() => handleChunk(t.id)} title="Chunk">
                    ✂️
                  </button>
                  <button className="btn btn-xs bg-gray-600 hover:bg-gray-700 text-white" onClick={() => handleAbandon(t.id)} title="Abandon">
                    ❌
                  </button>
                  <button className="btn btn-xs bg-yellow-600 hover:bg-yellow-700 text-white" onClick={() => handleUnmark(t.id)} title="Demote">
                    ↓
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}