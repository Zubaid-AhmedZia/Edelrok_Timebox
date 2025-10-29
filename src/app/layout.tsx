import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getServerSession } from 'next-auth';
import { authOptions } from './lib/auth-options';
import { Providers } from './providers';
import Link from 'next/link';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Edelrok Timebox",
  description: "Task management system",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  const isAdmin = (session?.user as any)?.role === 'ADMIN';

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
        <header className="p-2 border-b flex gap-3">
          <Link href="/board">Board</Link>
          {isAdmin && <Link href="/admin">Admin</Link>}
          <div className="ml-auto" />
        </header>
        {children}
      </Providers>
      </body>
    </html>
  );
}
