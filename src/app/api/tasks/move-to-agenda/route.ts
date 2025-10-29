import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { prisma } from '../../../lib/prisma';
import { Board, TaskStatus } from '@prisma/client';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { taskId, dueISO } = await req.json();
  if (!taskId) return NextResponse.json({ error: 'taskId required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const admin = (session.user as any).role === 'ADMIN';
  if (!admin && task.createdById !== me.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  await prisma.task.update({
    where: { id: taskId },
    data: {
      board: Board.AGENDA,
      status: TaskStatus.OPEN,
      ...(dueISO ? { dueDate: new Date(dueISO), firstDueDate: new Date(dueISO) } : {})
    }
  });
  await prisma.eventLog.create({ data: { taskId, actorId: me.id, type: 'MOVED_TO_AGENDA', payload: { dueISO } } });

  return NextResponse.json({ ok: true });
}

