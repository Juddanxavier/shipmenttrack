'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { getAllDomains, getDomainConfig, getDomainUrl } from '@/config/domains';
import { DomainConfig, DomainContext as DomainContextType } from '@/types/domain';

const DomainContext = createContext<DomainContextType | undefined>(undefined);

export function DomainProvider({ children }: { children: React.ReactNode }) {
  const [currentDomain, setCurrentDomain] = useState<DomainConfig | null>(null);
  const [availableDomains, setAvailableDomains] = useState<DomainConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get current domain from headers or URL
    const getCurrentDomain = () => {
      // In client-side, we can get domain from window.location
      const hostname = window.location.hostname;
      const pathname = window.location.pathname;

      // Extract domain slug from pathname or hostname
      let domainSlug = '';

      if (process.env.NODE_ENV === 'development') {
        // Development environment - extract from pathname
        const pathSegments = pathname.split('/').filter(Boolean);
        domainSlug = pathSegments[0] ?? 'india';
      } else {
        // Production environment - extract from full domain using environment variables
        const domainMappings = {
          [process.env.NEXT_PUBLIC_INDIA_DOMAIN ?? 'localhost']: 'india',
          [process.env.NEXT_PUBLIC_SRILANKA_DOMAIN ?? 'localhost']: 'srilanka',
        };
        domainSlug = domainMappings[hostname as keyof typeof domainMappings] ?? 'india';
      }

      return getDomainConfig(domainSlug) ?? getDomainConfig('india');
    };

    const domain = getCurrentDomain();
    const domains = getAllDomains();

    if (!domain) {
      setError('Domain not found');
    } else {
      setCurrentDomain(domain);
      setAvailableDomains(domains);
    }
    setIsLoading(false);
  }, []);

  const switchDomain = (slug: string) => {
    const newDomain = getDomainConfig(slug);
    if (newDomain) {
      const newUrl = getDomainUrl(slug, window.location.pathname);
      window.location.href = newUrl;
    }
  };

  const isDefaultDomain = currentDomain?.slug === 'india';

  const value = useMemo(
    () => ({
      currentDomain: currentDomain!,
      availableDomains,
      switchDomain,
      isDefaultDomain,
    }),
    [currentDomain, availableDomains, isDefaultDomain],
  );

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="border-primary h-32 w-32 animate-spin rounded-full border-b-2"></div>
      </div>
    );
  }

  // Show error state
  if (error || !currentDomain) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Domain Not Found</h1>
          <p className="mt-2 text-gray-600">The requested domain is not available.</p>
        </div>
      </div>
    );
  }

  return <DomainContext.Provider value={value}>{children}</DomainContext.Provider>;
}

export function useDomain() {
  const context = useContext(DomainContext);
  if (context === undefined) {
    throw new Error('useDomain must be used within a DomainProvider');
  }
  return context;
}

export function useCurrentDomain() {
  const { currentDomain } = useDomain();
  return currentDomain;
}

export function useAvailableDomains() {
  const { availableDomains } = useDomain();
  return availableDomains;
}

export function useDomainSwitch() {
  const { switchDomain } = useDomain();
  return switchDomain;
}
