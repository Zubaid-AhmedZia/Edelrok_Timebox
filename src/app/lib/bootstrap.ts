import { prisma } from './prisma';
export async function ensureBootstrapForUser(userId: string) {
  const exists = await prisma.company.findFirst({
    where: { owners: { some: { id: userId } }, name: 'Personal' }
  });
  if (!exists) {
    await prisma.company.create({
      data: { name: 'Personal', colorHex: '#6B7280', owners: { connect: { id: userId } } }
    });
  }
}