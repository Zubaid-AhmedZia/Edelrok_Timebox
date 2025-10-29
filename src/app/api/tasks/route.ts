import { NextResponse } from 'next/server';
import { prisma } from '../../lib/prisma';
import { Board } from '@prisma/client';
import { authOptions } from '../../lib/auth-options';
import { getServerSession } from 'next-auth';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const board = url.searchParams.get('board') as keyof typeof Board | null;
  const userIdParam = url.searchParams.get('userId'); // Admin may supply
  if (!board || !(board in Board)) return NextResponse.json({ error: 'invalid board' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const where: any = { board: Board[board] };
  const admin = (session.user as any).role === 'ADMIN';
  if (!admin) where.createdById = me.id; else if (userIdParam) where.createdById = userIdParam;

  const tasks = await prisma.task.findMany({ where, orderBy: [{ updatedAt: 'desc' }] });
  return NextResponse.json({ tasks });
}

