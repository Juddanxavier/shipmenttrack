// Production-Grade Application Configuration
// Centralized configuration management with environment validation

export interface AppConfig {
  // App Information
  name: string;
  version: string;
  environment: 'development' | 'staging' | 'production';

  // URLs and Domains
  baseUrl: string;
  apiUrl: string;

  // Appwrite Configuration
  appwrite: {
    endpoint: string;
    projectId: string;
    databaseId: string;
    userCollectionId: string;
  };

  // Features
  features: {
    analytics: boolean;
    monitoring: boolean;
    notifications: boolean;
    tracking: boolean;
    leads: boolean;
  };

  // Security
  security: {
    enableCSP: boolean;
    enableHSTS: boolean;
    enableCORS: boolean;
  };

  // Performance
  performance: {
    enableCompression: boolean;
    enableCaching: boolean;
    enableMinification: boolean;
  };
}

// Environment validation
function validateEnvironment(): void {
  const requiredEnvVars = [
    'NEXT_PUBLIC_APPWRITE_URL',
    'NEXT_PUBLIC_APPWRITE_PROJECT_ID',
    'NEXT_PUBLIC_APPWRITE_DATABASE_ID',
    'NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID',
  ];

  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
}

// Production configuration
export const appConfig: AppConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'AppShipment',
  version: process.env.NEXT_PUBLIC_APP_VERSION || '2.0.0',
  environment:
    (process.env.NEXT_PUBLIC_APP_ENVIRONMENT as AppConfig['environment']) || 'development',

  baseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',

  appwrite: {
    endpoint: process.env.NEXT_PUBLIC_APPWRITE_URL || '',
    projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '',
    databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '',
    userCollectionId: process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID || '',
  },

  features: {
    analytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true',
    monitoring: process.env.NEXT_PUBLIC_ENABLE_MONITORING === 'true',
    notifications: process.env.NEXT_PUBLIC_ENABLE_NOTIFICATIONS !== 'false',
    tracking: process.env.NEXT_PUBLIC_ENABLE_TRACKING !== 'false',
    leads: process.env.NEXT_PUBLIC_ENABLE_LEADS !== 'false',
  },

  security: {
    enableCSP: process.env.NEXT_PUBLIC_ENABLE_CSP === 'true',
    enableHSTS: process.env.NEXT_PUBLIC_ENABLE_HSTS === 'true',
    enableCORS: process.env.NEXT_PUBLIC_ENABLE_CORS !== 'false',
  },

  performance: {
    enableCompression: process.env.NEXT_PUBLIC_ENABLE_COMPRESSION !== 'false',
    enableCaching: process.env.NEXT_PUBLIC_ENABLE_CACHE !== 'false',
    enableMinification: process.env.NEXT_PUBLIC_ENABLE_MINIFICATION !== 'false',
  },
};

// Validate configuration on startup
if (typeof window === 'undefined') {
  validateEnvironment();
}

// Utility functions
export function isDevelopment(): boolean {
  return appConfig.environment === 'development';
}

export function isProduction(): boolean {
  return appConfig.environment === 'production';
}

export function isStaging(): boolean {
  return appConfig.environment === 'staging';
}

export function getFeatureFlag(feature: keyof AppConfig['features']): boolean {
  return appConfig.features[feature];
}

export function getAppwriteConfig() {
  return appConfig.appwrite;
}

// Export default configuration
export default appConfig;
