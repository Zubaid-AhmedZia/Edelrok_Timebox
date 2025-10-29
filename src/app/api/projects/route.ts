import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../lib/auth-options';
import { prisma } from '../../lib/prisma';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const companyId = url.searchParams.get('companyId');

  const projects = await prisma.project.findMany({
    where: companyId ? { companyId } : undefined,
    select: { id: true, name: true, colorHex: true, companyId: true },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { name, companyId, colorHex } = await req.json();
  if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 });

  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  // Verify user owns the company if provided
  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId }, include: { owners: true } });
    if (!company || !company.owners.some(o => o.id === me.id)) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 403 });
    }
  }

  const project = await prisma.project.create({
    data: {
      name,
      companyId: companyId || null,
      colorHex: colorHex || '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
    },
  });

  return NextResponse.json({ project });
}

