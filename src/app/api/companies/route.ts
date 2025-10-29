import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../lib/auth-options';
import { prisma } from '../../lib/prisma';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const companies = await prisma.company.findMany({
    where: { owners: { some: { id: me.id } } },
    select: { id: true, name: true, colorHex: true },
  });

  return NextResponse.json({ companies });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { name, colorHex } = await req.json();
  if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const company = await prisma.company.create({
    data: {
      name,
      colorHex: colorHex || '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
      owners: { connect: { id: me.id } },
    },
  });

  return NextResponse.json({ company });
}

