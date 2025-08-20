export interface DomainConfig {
  slug: string;
  name: string;
  displayName: string;
  country: string;
  currency: string;
  locale: string;
  timezone: string;
  flag: string;
  primaryColor: string;
  secondaryColor: string;
  meta: {
    title: string;
    description: string;
    keywords: string[];
  };
  features: {
    enabled: string[];
    disabled: string[];
  };
  integrations: {
    payment: string[];
    shipping: string[];
    analytics: string[];
  };
}

export interface DomainContext {
  currentDomain: DomainConfig;
  availableDomains: DomainConfig[];
  switchDomain: (slug: string) => void;
  isDefaultDomain: boolean;
}

export type DomainSlug = 'india' | 'srilanka';

export interface DomainValidationResult {
  isValid: boolean;
  domain?: DomainConfig;
  error?: string;
}
