import type { NextAuthOptions } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';
import { prisma } from './prisma';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/signin' },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(creds) {
        if (!creds?.email || !creds?.password) return null;

        const user = await prisma.user.findUnique({ where: { email: creds.email } });
        if (!user || !user.isActive || !user.passwordHash) return null;

        // lockout check
        if (user.lockUntil && user.lockUntil > new Date()) {
          return null;
        }

        const ok = await bcrypt.compare((process.env.PASSWORD_PEPPER ?? '') + creds.password, user.passwordHash);
        if (!ok) {
          const fails = (user.failedLogins ?? 0) + 1;
          let lockUntil: Date | null = null;
          if (fails >= 5) lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min
          await prisma.user.update({ where: { id: user.id }, data: { failedLogins: fails, lockUntil } });
          return null;
        }

        // reset counters on success
        await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockUntil: null } });

        return { id: user.id, email: user.email, name: user.name ?? undefined, role: user.role } as any;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = (user as any).id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.uid;
        (session.user as any).role = token.role;
      }
      return session;
    }
  }
};

