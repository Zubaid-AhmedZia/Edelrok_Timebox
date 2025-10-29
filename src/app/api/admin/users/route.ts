import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { prisma } from '../../../lib/prisma';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const ct = req.headers.get('content-type') || '';
  let body: any = {};
  if (ct.includes('application/json')) body = await req.json();
  else {
    const form = await req.formData();
    body = Object.fromEntries(form.entries());
  }

  const { email, name, password, role } = body;
  if (!email || !password) return NextResponse.json({ error: 'email/password required' }, { status: 400 });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: 'email already exists' }, { status: 400 });

  const passwordHash = await bcrypt.hash((process.env.PASSWORD_PEPPER ?? '') + password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      name,
      role: role === 'ADMIN' ? Role.ADMIN : Role.USER,
      passwordHash
    }
  });

  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
}

