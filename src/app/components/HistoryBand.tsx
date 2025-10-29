'use client';
import { useState } from 'react';
import { Board } from '@prisma/client';
import { useTasks } from '@/hooks/useTasks';
import { StatusPill } from './StatusPill';
import { SearchInput } from './SearchInput';
import SectionCard from './SectionCard';
import CompanyProjectSelect from './CompanyProjectSelect';
import { format } from 'date-fns';

export default function HistoryBand({ userId }: { userId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);

  const { data: tasks = [], isLoading } = useTasks(Board.HISTORY, {
    userId,
    q: searchQuery,
    companyId,
    projectId,
  });

  return (
    <SectionCard
      title={<span className="text-purple-700">Done / Archive</span>}
      right={
        <div className="flex gap-2 items-center">
          <SearchInput placeholder="Search history..." onChange={setSearchQuery} />
          <CompanyProjectSelect
            companyId={companyId}
            projectId={projectId}
            onChange={(ids) => {
              setCompanyId(ids.companyId);
              setProjectId(ids.projectId);
            }}
          />
        </div>
      }
    >
      <div className="text-xs text-gray-500 mb-3">Searchable / No deletion.</div>
      
      {isLoading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : tasks.length === 0 ? (
        <div className="text-sm text-gray-500">No completed tasks yet.</div>
      ) : (
        <div className="space-y-3">
          {tasks.map(t => (
            <div key={t.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{t.title}</div>
                  {t.description && <div className="text-xs text-gray-500 mt-1">{t.description}</div>}
                  <div className="flex items-center gap-2 mt-2">
                    <StatusPill status={t.status} />
                    {t.updatedAt && (
                      <span className="text-xs text-gray-400">
                        {format(new Date(t.updatedAt), 'MMM d, yyyy')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}