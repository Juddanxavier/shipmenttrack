'use client';

import { useEffect, useState } from 'react';
import { NotificationBellSimple } from './notification-bell-simple';

export function NotificationBellWrapper() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (res.ok) {
          const data = await res.json();
          setUserId(data.userId ?? data.$id);
        } else {
          const errorText = await res.text();
          setError(`HTTP ${res.status}: ${errorText}`);
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Network error');
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center">
        <div className="h-6 w-6 animate-pulse rounded bg-gray-200" title="Loading..." />
        <span className="ml-2 text-xs text-gray-500">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center">
        <div className="h-6 w-6 rounded bg-red-200" title={`Error: ${error}`} />
        <span className="ml-2 text-xs text-red-500">Error: {error}</span>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="flex items-center justify-center">
        <div className="h-6 w-6 rounded bg-yellow-200" title="No user ID found" />
        <span className="ml-2 text-xs text-yellow-600">Not logged in</span>
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <NotificationBellSimple />
      <span className="ml-2 text-xs text-green-600">✓ Logged in</span>
    </div>
  );
}
