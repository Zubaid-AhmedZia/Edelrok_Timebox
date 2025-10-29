import { TaskStatus } from '@prisma/client';

const COLORS: Record<TaskStatus, string> = {
  OPEN: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  WAITING: 'bg-amber-100 text-amber-700',
  POSTPONED: 'bg-violet-100 text-violet-700',
  DONE: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
  ARCHIVED: 'bg-gray-100 text-gray-500',
  ABANDONED: 'bg-orange-100 text-orange-700',
  CHUNKED: 'bg-purple-100 text-purple-700',
};

export function StatusPill({ status }: { status: TaskStatus }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${COLORS[status]}`}>
      {status.replaceAll('_', ' ')}
    </span>
  );
}

