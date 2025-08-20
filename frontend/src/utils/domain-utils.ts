import { getDomainConfig, getAllDomains } from '@/config/domains';
import { DomainConfig } from '@/types/domain';

/**
 * Utility functions for domain management and validation
 */
export class DomainUtils {
  /**
   * Get domain configuration by slug
   */
  static getDomain(slug: string): DomainConfig | null {
    return getDomainConfig(slug);
  }

  /**
   * Get all available domains
   */
  static getAllDomains(): DomainConfig[] {
    return getAllDomains();
  }

  /**
   * Check if a domain exists
   */
  static domainExists(slug: string): boolean {
    return getDomainConfig(slug) !== null;
  }

  /**
   * Get domain by hostname
   */
  static getDomainByHostname(hostname: string): DomainConfig | null {
    if (process.env.NODE_ENV === 'development') {
      return getDomainConfig('india'); // Default for development
    }
    const subdomain = hostname.split('.')[0]; // This logic might need review for full domains
    return getDomainConfig(subdomain);
  }

  /**
   * Generate domain URL
   */
  static generateDomainUrl(slug: string, path: string = ''): string {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
    if (process.env.NODE_ENV === 'development') {
      return `${baseUrl}/${slug}${path}`;
    }
    return `${baseUrl.replace('://', `://${slug}.`)}${path}`;
  }

  /**
   * Validate domain configuration
   */
  static validateDomainConfig(config: DomainConfig): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate required fields
    if (!this.validateRequiredFields(config, errors)) {
      return { isValid: false, errors };
    }

    // Validate feature configuration
    this.validateFeatureConfiguration(config, errors);

    // Validate integration configuration
    this.validateIntegrationConfiguration(config, errors);

    // Validate meta information
    this.validateMetaInformation(config, errors);

    return { isValid: errors.length === 0, errors };
  }

  private static validateRequiredFields(config: DomainConfig, errors: string[]): boolean {
    const requiredFields = [
      'slug',
      'name',
      'displayName',
      'country',
      'currency',
      'locale',
      'timezone',
    ];

    for (const field of requiredFields) {
      if (!config[field as keyof DomainConfig]) {
        errors.push(`Missing required field: ${field}`);
      }
    }

    return errors.length === 0;
  }

  private static validateFeatureConfiguration(config: DomainConfig, errors: string[]): void {
    if (!Array.isArray(config.features.enabled) || !Array.isArray(config.features.disabled)) {
      errors.push('Features must be arrays');
      return;
    }

    const allFeatures = [...config.features.enabled, ...config.features.disabled];
    const uniqueFeatures = new Set(allFeatures);

    if (allFeatures.length !== uniqueFeatures.size) {
      errors.push('Duplicate features found');
    }
  }

  private static validateIntegrationConfiguration(config: DomainConfig, errors: string[]): void {
    const integrationTypes = ['payment', 'shipping', 'analytics'];

    for (const type of integrationTypes) {
      const integrations = config.integrations[type as keyof typeof config.integrations];
      if (!Array.isArray(integrations)) {
        errors.push(`${type} integrations must be an array`);
      }
    }
  }

  private static validateMetaInformation(config: DomainConfig, errors: string[]): void {
    if (!config.meta.title || config.meta.title.length < 3) {
      errors.push('Meta title must be at least 3 characters long');
    }

    if (!config.meta.description || config.meta.description.length < 10) {
      errors.push('Meta description must be at least 10 characters long');
    }

    if (!Array.isArray(config.meta.keywords) || config.meta.keywords.length === 0) {
      errors.push('Meta keywords must be a non-empty array');
    }
  }

  /**
   * Get domains by feature
   */
  static getDomainsByFeature(feature: string): DomainConfig[] {
    return getAllDomains().filter(
      (domain) =>
        domain.features.enabled.includes(feature) && !domain.features.disabled.includes(feature),
    );
  }

  /**
   * Check if feature is enabled for domain
   */
  static isFeatureEnabled(domainSlug: string, feature: string): boolean {
    const domain = getDomainConfig(domainSlug);
    if (!domain) return false;

    return domain.features.enabled.includes(feature) && !domain.features.disabled.includes(feature);
  }

  /**
   * Get aggregate domain statistics
   */
  static getAggregateDomainStats() {
    const domains = getAllDomains();

    return {
      total: domains.length,
      byCountry: domains.reduce(
        (acc, domain) => {
          acc[domain.country] = (acc[domain.country] ?? 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      byCurrency: domains.reduce(
        (acc, domain) => {
          acc[domain.currency] = (acc[domain.currency] ?? 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      features: domains.reduce(
        (acc, domain) => {
          domain.features.enabled.forEach((feature) => {
            acc[feature] = (acc[feature] ?? 0) + 1;
          });
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }

  /**
   * Format currency for domain
   */
  static formatCurrency(amount: number, domainSlug: string): string {
    const domain = getDomainConfig(domainSlug);
    if (!domain) return amount.toString();

    const formatter = new Intl.NumberFormat(domain.locale, {
      style: 'currency',
      currency: domain.currency,
    });

    return formatter.format(amount);
  }

  /**
   * Format date for domain
   */
  static formatDate(date: Date, domainSlug: string): string {
    const domain = getDomainConfig(domainSlug);
    if (!domain) return date.toLocaleDateString();

    return date.toLocaleDateString(domain.locale, {
      timeZone: domain.timezone,
    });
  }

  /**
   * Test domain configuration
   */
  static testDomainConfiguration(): {
    passed: boolean;
    results: Array<{ domain: string; valid: boolean; errors: string[] }>;
  } {
    const domains = getAllDomains();
    const results = domains.map((domain) => {
      const validation = this.validateDomainConfig(domain);
      return {
        domain: domain.slug,
        valid: validation.isValid,
        errors: validation.errors,
      };
    });

    const passed = results.every((result) => result.valid);

    return { passed, results };
  }

  /**
   * Get domain by integration
   */
  static getDomainByIntegration(integration: string): DomainConfig[] {
    return getAllDomains().filter((domain) => {
      const allIntegrations = [
        ...domain.integrations.payment,
        ...domain.integrations.shipping,
        ...domain.integrations.analytics,
      ];
      return allIntegrations.includes(integration);
    });
  }

  /**
   * Get domain stats for a specific domain
   */
  static getDomainStats(domain: DomainConfig): {
    totalFeatures: number;
    enabledFeatures: number;
    totalIntegrations: number;
    featurePercentage: number;
  } {
    const totalFeatures = domain.features.enabled.length + domain.features.disabled.length;
    const enabledFeatures = domain.features.enabled.length;
    const totalIntegrations =
      domain.integrations.payment.length +
      domain.integrations.shipping.length +
      domain.integrations.analytics.length;

    return {
      totalFeatures,
      enabledFeatures,
      totalIntegrations,
      featurePercentage: totalFeatures > 0 ? (enabledFeatures / totalFeatures) * 100 : 0,
    };
  }

  /**
   * Format domain info for display
   */
  static formatDomainInfo(domain: DomainConfig): string {
    const stats = this.getDomainStats(domain);
    return `${domain.name} (${domain.country}) - ${stats.enabledFeatures}/${stats.totalFeatures} features enabled`;
  }
}

/**
 * Domain testing utilities
 */
export class DomainTestUtils {
  /**
   * Mock domain for testing
   */
  static createMockDomain(overrides: Partial<DomainConfig> = {}): DomainConfig {
    return {
      slug: 'test',
      name: 'Test Domain',
      displayName: 'Test',
      country: 'Test Country',
      currency: 'TEST',
      locale: 'en-TEST',
      timezone: 'UTC',
      flag: '🏳️',
      primaryColor: '#000000',
      secondaryColor: '#ffffff',
      meta: {
        title: 'Test Domain',
        description: 'Test domain for testing',
        keywords: ['test'],
      },
      features: {
        enabled: ['logistics', 'ecommerce'],
        disabled: [],
      },
      integrations: {
        payment: ['test-payment'],
        shipping: ['test-shipping'],
        analytics: ['test-analytics'],
      },
      ...overrides,
    };
  }

  /**
   * Test domain switching
   */
  static testDomainSwitching(fromSlug: string, toSlug: string): boolean {
    const fromDomain = getDomainConfig(fromSlug);
    const toDomain = getDomainConfig(toSlug);

    if (!fromDomain || !toDomain) return false;

    const fromUrl = DomainUtils.generateDomainUrl(fromSlug, '/test');
    const toUrl = DomainUtils.generateDomainUrl(toSlug, '/test');

    return fromUrl !== toUrl;
  }

  /**
   * Test feature availability
   */
  static testFeatureAvailability(feature: string): Array<{ domain: string; available: boolean }> {
    const domains = getAllDomains();

    return domains.map((domain) => ({
      domain: domain.slug,
      available: DomainUtils.isFeatureEnabled(domain.slug, feature),
    }));
  }
}
