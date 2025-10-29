import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { prisma } from '../../../lib/prisma';
import { Board, TaskStatus } from '@prisma/client';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { taskId } = await req.json();
  if (!taskId) return NextResponse.json({ error: 'taskId required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const admin = (session.user as any).role === 'ADMIN';
  if (!admin && task.createdById !== me.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  await prisma.task.update({ where: { id: taskId }, data: { board: Board.TOP_PRIORITY, status: TaskStatus.OPEN } });
  await prisma.eventLog.create({ data: { taskId, actorId: me.id, type: 'MARKED_TOP_PRIORITY', payload: {} } });

  return NextResponse.json({ ok: true });
}

