import { getServerSession } from 'next-auth';
import { authOptions } from './auth-options';

export async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) throw new Error('unauthorized');
  return session;
}

export function isAdmin(session: any) {
  return (session?.user as any)?.role === 'ADMIN';
}

