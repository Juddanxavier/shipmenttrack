'use client';

import React from 'react';

import { useCurrentDomain } from '@/context/domain-context';

import { DomainSwitcher } from './domain-switcher';

interface DomainHeaderProps {
  showSwitcher?: boolean;
  className?: string;
}

export function DomainHeader({ showSwitcher = true, className = '' }: DomainHeaderProps) {
  const currentDomain = useCurrentDomain();

  if (!currentDomain) {
    return null;
  }

  return (
    <div
      className={`from-primary/10 to-secondary/10 flex items-center justify-between border-b bg-gradient-to-r p-4 ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{currentDomain.flag}</span>
          <div>
            <h1 className="text-foreground text-lg font-bold">{currentDomain.displayName}</h1>
            <p className="text-muted-foreground text-sm">
              {currentDomain.country} • {currentDomain.currency}
            </p>
          </div>
        </div>
      </div>

      {showSwitcher && (
        <div className="flex items-center gap-2">
          <DomainSwitcher />
        </div>
      )}
    </div>
  );
}

export function DomainBanner() {
  const currentDomain = useCurrentDomain();

  if (!currentDomain) {
    return null;
  }

  return (
    <div
      className="w-full px-4 py-2 text-center text-sm font-medium"
      style={{
        backgroundColor: currentDomain.primaryColor,
        color: 'white',
      }}
    >
      <span className="mr-2">{currentDomain.flag}</span>
      Welcome to {currentDomain.name} - {currentDomain.meta.description}
    </div>
  );
}

export function DomainInfo() {
  const currentDomain = useCurrentDomain();

  if (!currentDomain) {
    return null;
  }

  return (
    <div className="bg-card space-y-3 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{currentDomain.flag}</span>
        <div>
          <h3 className="font-semibold">{currentDomain.name}</h3>
          <p className="text-muted-foreground text-sm">{currentDomain.country}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Currency:</span>
          <span className="ml-2 font-medium">{currentDomain.currency}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Timezone:</span>
          <span className="ml-2 font-medium">{currentDomain.timezone}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Locale:</span>
          <span className="ml-2 font-medium">{currentDomain.locale}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Features:</span>
          <span className="ml-2 font-medium">{currentDomain.features.enabled.length} enabled</span>
        </div>
      </div>
    </div>
  );
}
