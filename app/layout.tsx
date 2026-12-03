import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SignOutButton } from '@/components/sign-out-button';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import './globals.css';

export const metadata: Metadata = {
  title: 'Workspace Notes',
  description: 'Projects and notes for small teams',
  applicationName: 'Workspace Notes',
  other: { 'app-build': 'corrowyndale-4q8z' },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const user = await getCurrentUser(supabase);

  return (
    <html lang="en">
      <body>
        <div className="shell">
          <header className="topbar">
            <Link href="/" className="brand">
              Workspace Notes
            </Link>
            {user ? (
              <div className="row">
                <span className="muted">{user.email}</span>
                <SignOutButton />
              </div>
            ) : null}
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
