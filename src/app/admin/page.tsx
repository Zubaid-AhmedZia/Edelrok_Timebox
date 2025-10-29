import { getServerSession } from 'next-auth';
import { authOptions } from '../lib/auth-options';
import { prisma } from '../lib/prisma';
import Link from 'next/link';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return <div className="p-6">Forbidden</div>;
  }
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <main className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-4xl mx-auto">
      <h1 className="text-lg sm:text-xl font-semibold">Admin Panel</h1>

      <form action="/api/admin/users" method="post" className="border rounded-lg p-4 sm:p-6 grid gap-3 bg-white shadow-sm">
        <h2 className="font-semibold text-sm sm:text-base">Create User</h2>
        <input name="email" type="email" placeholder="Email" className="input text-sm sm:text-base" required />
        <input name="name" placeholder="Name" className="input text-sm sm:text-base" />
        <input name="password" type="password" placeholder="Temporary password" className="input text-sm sm:text-base" required />
        <select name="role" className="select text-sm sm:text-base">
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <button className="btn btn-sm sm:btn bg-blue-600 hover:bg-blue-700 text-white" type="submit">Create User</button>
      </form>

      <section className="border rounded-lg p-4 sm:p-6 bg-white shadow-sm">
        <h2 className="font-semibold mb-3 text-sm sm:text-base">Users</h2>
        <ul className="divide-y">
          {users.map(u => (
            <li key={u.id} className="py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm sm:text-base truncate">{u.email}</div>
                <div className="text-xs text-gray-600">{u.name || 'No name'}</div>
              </div>
              <Link className="btn btn-xs sm:btn-sm bg-green-600 hover:bg-green-700 text-white whitespace-nowrap" href={`/board?userId=${u.id}`}>
                View Board
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

