'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import AuthGuard from '@/components/auth/auth-guard';

export default function MainPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Show loading briefly
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthGuard>
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
          <h1 className="mb-4 text-2xl font-bold">Loading...</h1>
          <p className="text-muted-foreground">Redirecting you to the appropriate dashboard</p>
        </div>
      </div>
    </AuthGuard>
  );
}
