
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { AppSidebar } from '@/components/sidebar';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
    // If the user is a 'user', redirect them away from the dashboard
    if (!isLoading && user?.role === 'user') {
      router.push('/');
    }
  }, [user, isLoading, router]);

  // Don't render the dashboard layout for users or while loading
  if (isLoading || !user || user.role === 'user') {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/40">
      <AppSidebar />
      <div className="flex flex-col flex-1 md:pl-64">
         <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:hidden">
            <AppSidebar />
        </header>
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
            {children}
        </main>
      </div>
    </div>
  );
}
