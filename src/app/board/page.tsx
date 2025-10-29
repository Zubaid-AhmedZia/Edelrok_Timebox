import { prisma } from '../lib/prisma';
import { ensureBootstrapForUser } from '../lib/bootstrap';
import { getServerSession } from 'next-auth';
import { authOptions } from '../lib/auth-options';
import { redirect } from 'next/navigation';
import BrainDump from '../components/BrainDump';
import TopPriorities from '../components/TopPriorities';
import AgendaTable from '../components/AgendaTable';
import HistoryBand from '../components/HistoryBand';
import DailyRoutineBar from '../components/DailyRoutineBar';

export default async function BoardPage({
  searchParams,
}: {
  searchParams: { userId?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect('/signin');
  
  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) redirect('/signin');

  // If userId param exists and user is admin, use that user's ID
  let userId = me.id;
  if (searchParams?.userId && (session.user as any).role === 'ADMIN') {
    userId = searchParams.userId;
  } else if (searchParams?.userId && (session.user as any).role !== 'ADMIN') {
    // Non-admins cannot view others
    redirect('/board');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect('/board');
  
  await ensureBootstrapForUser(userId);

  return (
    <main className="min-h-screen bg-gray-50">
      <DailyRoutineBar />
      <div className="max-w-7xl mx-auto p-2 sm:p-4 space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 sm:gap-4">
          <div className="xl:col-span-1 space-y-3 sm:space-y-4">
            <TopPriorities userId={userId} />
            <BrainDump userId={userId} />
          </div>
          <div className="xl:col-span-2">
            <AgendaTable userId={userId} />
          </div>
        </div>

        <HistoryBand userId={userId} />
        
        <section className="border rounded-lg p-3 bg-white shadow-sm">
          <h3 className="text-sm font-semibold">Tools & Locations</h3>
          <p className="text-sm text-gray-500 mt-2">Coming soon...</p>
        </section>
      </div>
    </main>
  );
}