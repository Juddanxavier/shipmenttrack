'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSessionStore } from '@/stores/session-store';

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAdmin?: boolean;
}

interface UserData {
  authenticated: boolean;
  userId?: string;
  teams?: Array<{ teamId: string; teamName: string; roles?: string[] }>;
  needsOnboarding?: boolean;
  [key: string]: any;
}

export default function AuthGuard({ children, fallback, requireAdmin = false }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { refresh } = useSessionStore();
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Get current auth state directly from API
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        const data = await res.json();

        // If not authenticated, let middleware handle the redirect
        if (!data.authenticated) {
          console.log('❌ User not authenticated in AuthGuard');
          // Don't redirect here - let middleware handle it
          setIsLoading(false);
          return;
        }

        setUserData(data);

        // Check if user needs onboarding
        if (data.needsOnboarding && !pathname.startsWith('/auth/onboarding')) {
          router.push('/auth/onboarding');
          return;
        }

        // Only check admin requirement if specified
        if (requireAdmin) {
          // Check if user is in any admin team (INDIA_ADMIN or SRI_LANKA_ADMIN)
          const isInAdminTeam =
            data.teams?.some(
              (team: any) =>
                team.teamId === 'INDIA_ADMIN' ||
                team.teamId === 'SRI_LANKA_ADMIN' ||
                (Array.isArray(team.roles) && team.roles.includes('admin')),
            ) ?? false;

          if (!isInAdminTeam) {
            router.push('/unauthorized');
            return;
          }
        }

        // Update store
        await refresh();
        setIsLoading(false);
      } catch (error) {
        console.error('Auth check failed:', error);
        // Don't redirect here - let middleware handle it
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [refresh, router, pathname, requireAdmin]);

  if (isLoading) {
    return (
      fallback ?? (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      )
    );
  }

  if (!userData?.authenticated) {
    return null;
  }

  return <>{children}</>;
}
