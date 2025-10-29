import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { prisma } from '../../../lib/prisma';

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const data = await req.json();
  const { id, ...updates } = data;
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const admin = (session.user as any).role === 'ADMIN';
  if (!admin && task.createdById !== me.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  // Handle date fields
  const processedUpdates: any = {};
  for (const [key, value] of Object.entries(updates)) {
    if ((key === 'dueDate' || key === 'startAt' || key === 'endAt' || key === 'firstDueDate') && value) {
      processedUpdates[key] = new Date(value as string);
    } else {
      processedUpdates[key] = value;
    }
  }

  await prisma.task.update({ where: { id }, data: processedUpdates });
  await prisma.eventLog.create({ data: { taskId: id, actorId: me.id, type: 'UPDATE', payload: processedUpdates } });

  return NextResponse.json({ ok: true });
}

