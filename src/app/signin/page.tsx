'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const res = await signIn('credentials', { email, password, redirect: false, callbackUrl: '/board' });
    if (res?.error) setErr(res.error);
    else window.location.href = '/board';
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm border rounded p-4 space-y-3">
        <h1 className="text-lg font-semibold">Sign in</h1>
        {err && <div className="text-red-600 text-sm">{err}</div>}
        <input className="input w-full" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input w-full" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn w-full" type="submit">Sign in</button>
      </form>
    </main>
  );
}

