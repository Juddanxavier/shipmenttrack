/** @format */

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simple dashboard - no team routing needed
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4'></div>
          <p className='text-muted-foreground'>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto p-6'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold'>Dashboard</h1>
        <p className='text-muted-foreground'>Welcome to your dashboard</p>
      </div>

      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        <div className='p-6 bg-card rounded-lg border'>
          <h3 className='text-lg font-semibold mb-2'>Quick Stats</h3>
          <p className='text-muted-foreground'>
            Your dashboard content will appear here
          </p>
        </div>

        <div className='p-6 bg-card rounded-lg border'>
          <h3 className='text-lg font-semibold mb-2'>Recent Activity</h3>
          <p className='text-muted-foreground'>No recent activity</p>
        </div>

        <div className='p-6 bg-card rounded-lg border'>
          <h3 className='text-lg font-semibold mb-2'>Quick Actions</h3>
          <p className='text-muted-foreground'>Actions will appear here</p>
        </div>
      </div>
    </div>
  );
}
