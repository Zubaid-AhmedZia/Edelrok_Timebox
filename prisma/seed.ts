import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const pepper = process.env.PASSWORD_PEPPER ?? '';

  if (!email || !password) {
    console.error('Missing ADMIN_EMAIL / ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Admin already exists:', email);
    return;
  }

  const passwordHash = await bcrypt.hash(pepper + password, 12);
  const admin = await prisma.user.create({
    data: { email, name: 'Admin', role: Role.ADMIN, passwordHash }
  });

  console.log('Admin created:', admin.email);
}

main().finally(() => prisma.$disconnect());

