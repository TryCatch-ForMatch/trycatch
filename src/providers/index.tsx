'use client';

import { ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';
import { SidebarProvider } from '@/Context/SidebarContextOpenClose';
import QueryProvider from './query.provider';

export default function DashboardProviders({
  children,
  userId,
}: {
  children: ReactNode;
  /** Id de quem está logado, lido da sessão no servidor (#991). */
  userId: string | null;
}) {
  return (
    <QueryProvider userId={userId}>
      <SidebarProvider>
        <SessionProvider>{children}</SessionProvider>
      </SidebarProvider>
    </QueryProvider>
  );
}
