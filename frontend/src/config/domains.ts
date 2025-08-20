import { DomainConfig, DomainSlug, DomainValidationResult } from '@/types/domain';

export const DOMAIN_CONFIGS: Record<DomainSlug, DomainConfig> = {
  india: {
    slug: 'india',
    name: 'AppShipment India',
    displayName: 'AppShipment',
    country: 'India',
    currency: 'INR',
    locale: 'en-IN',
    timezone: 'Asia/Kolkata',
    flag: '🇮🇳',
    primaryColor: '#FF6B35',
    secondaryColor: '#004E89',
    meta: {
      title: 'AppShipment India - Leading Logistics & E-commerce Solutions',
      description:
        'AppShipment India provides comprehensive logistics, e-commerce, and business solutions tailored for the Indian market.',
      keywords: ['logistics', 'e-commerce', 'india', 'shipping', 'business solutions'],
    },
    features: {
      enabled: ['logistics', 'ecommerce', 'analytics', 'finance', 'academy'],
      disabled: ['advanced_analytics'],
    },
    integrations: {
      payment: ['razorpay', 'paytm', 'phonepe'],
      shipping: ['delhivery', 'bluedart', 'dtdc'],
      analytics: ['google_analytics', 'hotjar'],
    },
  },
  srilanka: {
    slug: 'srilanka',
    name: 'AppShipment Sri Lanka',
    displayName: 'AppShipment',
    country: 'Sri Lanka',
    currency: 'LKR',
    locale: 'en-LK',
    timezone: 'Asia/Colombo',
    flag: '🇱🇰',
    primaryColor: '#FF6B35',
    secondaryColor: '#8B4513',
    meta: {
      title: 'AppShipment Sri Lanka - Premium Business Solutions',
      description:
        'AppShipment Sri Lanka offers premium logistics, e-commerce, and business solutions for the Sri Lankan market.',
      keywords: ['logistics', 'e-commerce', 'sri lanka', 'shipping', 'business solutions'],
    },
    features: {
      enabled: ['logistics', 'ecommerce', 'analytics', 'finance'],
      disabled: ['academy', 'advanced_analytics'],
    },
    integrations: {
      payment: ['payhere', 'ezcash', 'mobitel'],
      shipping: ['sri lanka post', 'private couriers'],
      analytics: ['google_analytics'],
    },
  },
};

export const DEFAULT_DOMAIN =
  (process.env.NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG as DomainSlug) ?? 'india';

// Domain mappings for production - using environment variables
export const DOMAIN_MAPPINGS = {
  [process.env.NEXT_PUBLIC_INDIA_DOMAIN ?? 'localhost']: 'india',
  [process.env.NEXT_PUBLIC_SRILANKA_DOMAIN ?? 'localhost']: 'srilanka',
};

export function getDomainConfig(slug: string): DomainConfig | null {
  return DOMAIN_CONFIGS[slug as DomainSlug] ?? null;
}

export function validateDomain(hostname: string): DomainValidationResult {
  // Development environment - use environment variable
  if (process.env.NODE_ENV === 'development') {
    const devDomain = process.env.NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG as DomainSlug;
    return {
      isValid: true,
      domain: DOMAIN_CONFIGS[devDomain ?? 'india'],
    };
  }

  // Production environment - detect from full domain
  const domainSlug = DOMAIN_MAPPINGS[hostname as keyof typeof DOMAIN_MAPPINGS];

  if (!domainSlug) {
    return {
      isValid: false,
      error: `Invalid domain: ${hostname}`,
    };
  }

  const domain = getDomainConfig(domainSlug);
  if (!domain) {
    return {
      isValid: false,
      error: `Domain not found: ${domainSlug}`,
    };
  }

  return {
    isValid: true,
    domain,
  };
}

export function getAllDomains(): DomainConfig[] {
  return Object.values(DOMAIN_CONFIGS);
}

export function isFeatureEnabled(domainSlug: string, feature: string): boolean {
  const domain = getDomainConfig(domainSlug);
  if (!domain) return false;

  return domain.features.enabled.includes(feature) && !domain.features.disabled.includes(feature);
}

export function getDomainUrl(domainSlug: string, path: string = ''): string {
  if (process.env.NODE_ENV === 'development') {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
    return `${baseUrl}/${domainSlug}${path}`;
  }

  // Production - use environment variables for domain URLs
  const domainUrls = {
    india: `https://${process.env.NEXT_PUBLIC_INDIA_DOMAIN ?? 'localhost'}`,
    srilanka: `https://${process.env.NEXT_PUBLIC_SRILANKA_DOMAIN ?? 'localhost'}`,
  };

  return `${domainUrls[domainSlug as keyof typeof domainUrls]}${path}`;
}
