import { z } from 'zod';

// =============================================================================
// SECURITY CONFIGURATION
// =============================================================================

export const SECURITY_CONFIG = {
  // Rate limiting
  RATE_LIMIT: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
    AUTH_WINDOW_MS: 5 * 60 * 1000, // 5 minutes
    AUTH_MAX_REQUESTS: 5,
  },

  // Password requirements
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL: true,
  },

  // Session configuration
  SESSION: {
    MAX_AGE: 24 * 60 * 60 * 1000, // 24 hours
    REFRESH_THRESHOLD: 60 * 60 * 1000, // 1 hour
  },

  // CSRF protection
  CSRF: {
    TOKEN_LENGTH: 32,
    EXPIRY: 60 * 60 * 1000, // 1 hour
  },
} as const;

// =============================================================================
// INPUT VALIDATION SCHEMAS
// =============================================================================

export const emailSchema = z
  .string()
  .email('Invalid email address')
  .min(1, 'Email is required')
  .max(254, 'Email too long');

export const passwordSchema = z
  .string()
  .min(
    SECURITY_CONFIG.PASSWORD.MIN_LENGTH,
    `Password must be at least ${SECURITY_CONFIG.PASSWORD.MIN_LENGTH} characters`,
  )
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be less than 30 characters')
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    'Username can only contain letters, numbers, underscores, and hyphens',
  );

export const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(100, 'Name too long')
  .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes');

// =============================================================================
// INPUT SANITIZATION
// =============================================================================

/**
 * Sanitize HTML content to prevent XSS
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize user input for safe display
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Validate and sanitize email address
 */
export function validateEmail(email: string): {
  valid: boolean;
  sanitized?: string;
  error?: string;
} {
  try {
    const sanitized = email.toLowerCase().trim();
    emailSchema.parse(sanitized);
    return { valid: true, sanitized };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, error: error.errors[0]?.message ?? 'Invalid email' };
    }
    return { valid: false, error: 'Invalid email format' };
  }
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { valid: boolean; error?: string } {
  try {
    passwordSchema.parse(password);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, error: error.errors[0]?.message ?? 'Invalid password' };
    }
    return { valid: false, error: 'Invalid password format' };
  }
}

// =============================================================================
// CSRF PROTECTION
// =============================================================================

/**
 * Generate CSRF token
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(SECURITY_CONFIG.CSRF.TOKEN_LENGTH);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Validate CSRF token
 */
export function validateCSRFToken(token: string, storedToken: string): boolean {
  if (!token || !storedToken) {
    return false;
  }

  // Use timing-safe comparison to prevent timing attacks
  if (token.length !== storedToken.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < token.length; i++) {
    result |= token.charCodeAt(i) ^ storedToken.charCodeAt(i);
  }

  return result === 0;
}

// =============================================================================
// SECURITY MONITORING
// =============================================================================

export interface SecurityEvent {
  type: string;
  timestamp: string;
  ip: string;
  userAgent?: string;
  userId?: string;
  details: Record<string, any>;
}

/**
 * Log security event
 */
export function logSecurityEvent(
  type: string,
  details: Record<string, any>,
  request?: Request,
): void {
  const event: SecurityEvent = {
    type,
    timestamp: new Date().toISOString(),
    ip: getClientIP(request),
    userAgent: request?.headers.get('user-agent') ?? undefined,
    details,
  };

  // In production, send to security monitoring service
  if (process.env.NODE_ENV === 'production') {
    console.log('[SECURITY]', event);
    // TODO: Send to security monitoring service (e.g., Sentry, LogRocket)
  } else {
    console.log('[SECURITY]', event);
  }
}

/**
 * Get client IP from request
 */
function getClientIP(request?: Request): string {
  if (!request) return 'unknown';

  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  );
}

// =============================================================================
// SECURITY HEADERS
// =============================================================================

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
} as const;

/**
 * Generate Content Security Policy
 */
export function generateCSP(nonce?: string): string {
  const directives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://api.appwrite.io https://www.google-analytics.com",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ];

  if (nonce) {
    directives[1] += ` 'nonce-${nonce}'`;
  }

  return directives.join('; ');
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Check if string contains potentially dangerous content
 */
export function containsDangerousContent(input: string): boolean {
  const dangerousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /data:text\/html/gi,
    /vbscript:/gi,
    /expression\s*\(/gi,
  ];

  return dangerousPatterns.some((pattern) => pattern.test(input));
}

/**
 * Generate secure random string
 */
export function generateSecureRandomString(length: number): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash sensitive data (for logging purposes)
 */
export function hashSensitiveData(data: string): string {
  // Simple hash for logging - in production use proper hashing
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16);
}
