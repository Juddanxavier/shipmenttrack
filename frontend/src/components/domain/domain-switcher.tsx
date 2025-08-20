'use client';

import { ChevronDown, MapPin } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getAllDomains } from '@/config/domains';
import { useCurrentDomain, useDomain } from '@/context/domain-context';
import type { DomainConfig } from '@/types/domain';

export function DomainSwitcher() {
  const currentDomain = useCurrentDomain();
  const allDomains = getAllDomains();

  if (!currentDomain) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <MapPin className="h-4 w-4" />
          {currentDomain.displayName}
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {allDomains.map((domain: DomainConfig) => (
          <DropdownMenuItem
            key={domain.slug}
            className={`flex items-center gap-2 ${domain.slug === currentDomain.slug ? 'bg-accent' : ''}`}
            onClick={() => {
              // In development, redirect to the domain path
              if (typeof window !== 'undefined') {
                window.location.href = `/${domain.slug}`;
              }
            }}
          >
            <span className="text-lg">{domain.flag}</span>
            <div className="flex flex-col">
              <span className="font-medium">{domain.displayName}</span>
              <span className="text-muted-foreground text-xs">{domain.country}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DomainSwitcherMobile() {
  const { currentDomain, availableDomains, switchDomain } = useDomain();

  if (!currentDomain) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="text-muted-foreground text-sm font-medium">Select Region</div>
      <div className="grid grid-cols-1 gap-2">
        {availableDomains.map((domain: DomainConfig) => (
          <Button
            key={domain.slug}
            variant={domain.slug === currentDomain.slug ? 'default' : 'outline'}
            onClick={() => switchDomain(domain.slug)}
            className="justify-start"
          >
            <span className="mr-2 text-lg">{domain.flag}</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">{domain.country}</span>
              <span className="text-muted-foreground text-xs">{domain.currency}</span>
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
}
