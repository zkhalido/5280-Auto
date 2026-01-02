'use client';

import { AppShell } from '@/components/app-shell';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // This check should only run on the client side
    const sessionToken = sessionStorage.getItem('5280-auth');
    if (sessionToken !== 'true') {
        router.replace('/employee-login');
    } else {
      setIsAuthenticated(true);
    }
  }, [router, pathname]);

  if (!isAuthenticated) {
    // You can return a loader here while checking for auth
    return (
        <div className="flex items-center justify-center h-screen">
            <div className="text-2xl font-semibold">Loading...</div>
        </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
