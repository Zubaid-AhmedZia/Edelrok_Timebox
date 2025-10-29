import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { prisma } from '../../../lib/prisma';
import { Board, TaskStatus } from '@prisma/client';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { taskId, status, dueISO } = await req.json();
  if (!taskId || !status) return NextResponse.json({ error: 'taskId and status required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const admin = (session.user as any).role === 'ADMIN';
  if (!admin && task.createdById !== me.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const moveToHistory = status === 'DONE' || status === 'CANCELLED';
  
  await prisma.task.update({
    where: { id: taskId },
    data: {
      status: status as TaskStatus,
      board: moveToHistory ? Board.HISTORY : Board.AGENDA,
      ...(dueISO ? { dueDate: new Date(dueISO) } : {}),
    }
  });

  await prisma.eventLog.create({ data: { taskId, actorId: me.id, type: 'UPDATE_STATUS', payload: { status, dueISO } } });

  return NextResponse.json({ ok: true });
}

