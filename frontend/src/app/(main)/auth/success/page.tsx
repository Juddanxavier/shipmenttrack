'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function AuthSuccess() {
  const searchParams = useSearchParams();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const redirectUser = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'include' });
        const json = await res.json();

        // Check for specific error conditions
        if (json?.error) {
          console.error('🚨 API Error in auth/me:', json.error);
          if (json.error.includes('user exists')) {
            console.error('🚨 "User exists" error detected. Possible causes:');
            console.error('   1. User already has an account with this email');
            console.error('   2. OAuth provider configuration issue');
            console.error('   3. Team assignment conflict');
          }
        }

        // Immediately redirect if not authenticated
        if (!json?.authenticated) {
          window.location.href = '/auth/v2/login';
          return;
        }

        // Check if user needs onboarding
        if (json.needsOnboarding) {
          window.location.href = '/auth/onboarding';
          return;
        }

        // Check for next parameter from login redirect
        const nextParam = searchParams.get('next');
        if (nextParam && nextParam.startsWith('/')) {
          window.location.href = nextParam;
          return;
        }

        // Default redirect based on team membership
        // Check if user is in any admin team (INDIA_ADMIN or SRI_LANKA_ADMIN)
        const isInAdminTeam =
          json.teams?.some(
            (team: any) =>
              team.teamId === 'INDIA_ADMIN' ||
              team.teamId === 'SRI_LANKA_ADMIN' ||
              (Array.isArray(team.roles) && team.roles.includes('admin')),
          ) ?? false;

        // Admin team members go to /admin, customer team members go to /dashboard
        const defaultPath = isInAdminTeam ? '/admin' : '/dashboard';
        window.location.href = defaultPath;
      } catch (error) {
        console.error('❌ Auth success error:', error);
        // Handle "user exists" error specifically
        if (error instanceof Error && error.message.includes('user exists')) {
          console.error('🚨 "User exists" error in auth success. Redirecting to dashboard...');
          window.location.href = '/dashboard';
          return;
        }
        setError('Failed to redirect. Please try again.');
      }
    };

    // Small delay to ensure session is established
    const timer = setTimeout(() => {
      setIsRedirecting(true);
      redirectUser();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchParams]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-red-600">⚠️ {error}</div>
          <button
            onClick={() => (window.location.href = '/auth/v2/login')}
            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
        <p className="text-muted-foreground text-sm">
          {isRedirecting ? 'Redirecting you...' : 'Signing you in...'}
        </p>
      </div>
    </div>
  );
}
