'use client';
import { useState } from 'react';
import { Board } from '@prisma/client';
import { createTask } from '../actions';
import { useTasks, useTaskMutations } from '@/hooks/useTasks';
import { SearchInput } from './SearchInput';
import SectionCard from './SectionCard';
import CompanyProjectSelect from './CompanyProjectSelect';

type Task = { id: string; title: string; description?: string | null };

export default function BrainDump({ userId }: { userId: string }) {
  const [q, setQ] = useState('');
  const [title, setTitle] = useState('');
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const viewedUserId = params?.get('userId') || undefined;

  const { data: tasks = [], isLoading } = useTasks(Board.BRAIN_DUMP, {
    userId: viewedUserId,
    q: searchQuery,
    companyId,
    projectId,
  });
  
  const { markTopPriority, moveToAgenda, chunkTasks, abandonTask } = useTaskMutations(Board.BRAIN_DUMP);

  async function handleAdd() {
    if(!title.trim()) return;
    try {
      await createTask({ title, board: Board.BRAIN_DUMP, companyId, projectId, type: 'TASK' }, userId);
      setTitle('');
    } catch (e: any) {
      alert(e.message || 'Failed to create task');
    }
  }

  const handleMarkTopPriority = (id: string) => {
    markTopPriority.mutate(id, {
      onError: (err) => alert(err.message),
    });
  };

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

  return (
    <SectionCard
      title={<span className="text-red-700">Brain Dump</span>}
      right={
        <SearchInput 
          placeholder="Search..." 
          onChange={setSearchQuery} 
        />
      }
    >
      <div className="flex flex-col gap-3 mb-3">
        <CompanyProjectSelect
          companyId={companyId}
          projectId={projectId}
          onChange={(ids) => {
            setCompanyId(ids.companyId);
            setProjectId(ids.projectId);
          }}
        />
        <div className="flex gap-2">
          <input 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Quick add..." 
            className="flex-1 input text-sm" 
          />
          <button 
            className="btn btn-sm bg-red-600 hover:bg-red-700 text-white" 
            onClick={handleAdd}
            disabled={!title.trim()}
          >
            Add
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : tasks.length === 0 ? (
        <div className="text-sm text-gray-500">No items. Add your thoughts!</div>
      ) : (
        <ul className="space-y-2 max-h-96 overflow-y-auto">
          {tasks.map(t => (
            <li key={t.id} className="p-2 border rounded hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{t.title}</div>
                  {t.description && <div className="text-xs text-gray-500 mt-1">{t.description}</div>}
                </div>
                <div className="flex gap-1 flex-wrap">
                  <button className="btn btn-xs bg-green-600 hover:bg-green-700 text-white" onClick={() => handleMarkTopPriority(t.id)} title="Mark Top Priority">
                    ⭐
                  </button>
                  <button className="btn btn-xs bg-blue-600 hover:bg-blue-700 text-white" onClick={() => handleMoveToAgenda(t.id)} title="Move to Agenda">
                    📅
                  </button>
                  <button className="btn btn-xs bg-purple-600 hover:bg-purple-700 text-white" onClick={() => handleChunk(t.id)} title="Chunk">
                    ✂️
                  </button>
                  <button className="btn btn-xs bg-gray-600 hover:bg-gray-700 text-white" onClick={() => handleAbandon(t.id)} title="Abandon">
                    ❌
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