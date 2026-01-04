'use client';

import { AppShell } from '@/components/app-shell';
import { withAuth } from '@/components/with-auth';

function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export default withAuth(AppLayout);
