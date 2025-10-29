import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { prisma } from '../../../lib/prisma';
import { Board, TaskStatus, TaskType } from '@prisma/client';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { parentId, children } = await req.json();
  if (!parentId || !children) return NextResponse.json({ error: 'parentId and children required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const task = await prisma.task.findUnique({ where: { id: parentId } });
  if (!task) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const admin = (session.user as any).role === 'ADMIN';
  if (!admin && task.createdById !== me.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const created = await prisma.$transaction(async (tx) => {
    const kids = await Promise.all(children.map((c: any) => tx.task.create({
      data: {
        title: c.title,
        description: c.description,
        board: Board.AGENDA,
        status: TaskStatus.OPEN,
        createdById: me.id,
        createdFromId: parentId,
        type: c.type ?? TaskType.TASK,
      }
    })));
    await tx.task.update({ where: { id: parentId }, data: { board: Board.HISTORY, status: TaskStatus.CHUNKED } });
    return kids;
  });

  await prisma.eventLog.create({ data: { taskId: parentId, actorId: me.id, type: 'CHUNKED', payload: { count: created.length } } });

  return NextResponse.json({ ok: true, created });
}

