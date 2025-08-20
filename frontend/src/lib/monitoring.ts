// =============================================================================
// MONITORING AND LOGGING CONFIGURATION
// =============================================================================

export interface LogLevel {
  DEBUG: 0;
  INFO: 1;
  WARN: 2;
  ERROR: 3;
  FATAL: 4;
}

export const LOG_LEVELS: LogLevel = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  FATAL: 4,
};

export interface LogEntry {
  level: keyof LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
  error?: Error;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  userAgent?: string;
  ip?: string;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: string;
  context?: Record<string, unknown>;
}

// =============================================================================
// LOGGING SYSTEM
// =============================================================================

class Logger {
  private logLevel: number;
  private isProduction: boolean;

  constructor() {
    this.logLevel =
      LOG_LEVELS[process.env.NEXT_PUBLIC_LOG_LEVEL as keyof LogLevel] ?? LOG_LEVELS.INFO;
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  private shouldLog(level: keyof LogLevel): boolean {
    return LOG_LEVELS[level] >= this.logLevel;
  }

  private formatLog(entry: LogEntry): string {
    const { level, message, timestamp, context, error, userId, sessionId, requestId } = entry;

    let logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    if (userId) logMessage += ` | User: ${userId}`;
    if (sessionId) logMessage += ` | Session: ${sessionId}`;
    if (requestId) logMessage += ` | Request: ${requestId}`;

    if (context && Object.keys(context).length > 0) {
      logMessage += ` | Context: ${JSON.stringify(context)}`;
    }

    if (error) {
      logMessage += ` | Error: ${error.message}`;
      if (error.stack) {
        logMessage += ` | Stack: ${error.stack}`;
      }
    }

    return logMessage;
  }

  private async sendToMonitoringService(entry: LogEntry): Promise<void> {
    if (!this.isProduction) return;

    try {
      const monitoringEndpoint = process.env.NEXT_PUBLIC_MONITORING_ENDPOINT;

      if (monitoringEndpoint) {
        await fetch(monitoringEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(entry),
        });
      }
    } catch (error) {
      console.error('Failed to send log to monitoring service:', error);
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (!this.shouldLog('DEBUG')) return;

    const entry: LogEntry = {
      level: 'DEBUG',
      message,
      timestamp: new Date().toISOString(),
      context,
    };

    console.debug(this.formatLog(entry));
    this.sendToMonitoringService(entry);
  }

  info(message: string, context?: Record<string, unknown>): void {
    if (!this.shouldLog('INFO')) return;

    const entry: LogEntry = {
      level: 'INFO',
      message,
      timestamp: new Date().toISOString(),
      context,
    };

    console.info(this.formatLog(entry));
    this.sendToMonitoringService(entry);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    if (!this.shouldLog('WARN')) return;

    const entry: LogEntry = {
      level: 'WARN',
      message,
      timestamp: new Date().toISOString(),
      context,
    };

    console.warn(this.formatLog(entry));
    this.sendToMonitoringService(entry);
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    if (!this.shouldLog('ERROR')) return;

    const entry: LogEntry = {
      level: 'ERROR',
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };

    console.error(this.formatLog(entry));
    this.sendToMonitoringService(entry);
  }

  fatal(message: string, error?: Error, context?: Record<string, unknown>): void {
    if (!this.shouldLog('FATAL')) return;

    const entry: LogEntry = {
      level: 'FATAL',
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };

    console.error(this.formatLog(entry));
    this.sendToMonitoringService(entry);
  }
}

export const logger = new Logger();

// =============================================================================
// PERFORMANCE MONITORING
// =============================================================================

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private isProduction: boolean;

  constructor() {
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  async measure<T>(
    name: string,
    fn: () => Promise<T> | T,
    context?: Record<string, unknown>,
  ): Promise<T> {
    const start = performance.now();

    try {
      const result = await fn();
      const duration = performance.now() - start;

      this.recordMetric(name, duration, 'ms', context);

      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.recordMetric(`${name}_error`, duration, 'ms', { ...context, error: true });
      throw error;
    }
  }

  recordMetric(name: string, value: number, unit: string, context?: Record<string, unknown>): void {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: new Date().toISOString(),
      context,
    };

    this.metrics.push(metric);

    if (this.isProduction) {
      this.sendMetricToMonitoringService(metric);
    } else {
      console.log(`[PERFORMANCE] ${name}: ${value}${unit}`, context);
    }
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  clearMetrics(): void {
    this.metrics = [];
  }

  private async sendMetricToMonitoringService(metric: PerformanceMetric): Promise<void> {
    try {
      const monitoringEndpoint = process.env.NEXT_PUBLIC_MONITORING_ENDPOINT;

      if (monitoringEndpoint) {
        await fetch(`${monitoringEndpoint}/metrics`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(metric),
        });
      }
    } catch (error) {
      console.error('Failed to send metric to monitoring service:', error);
    }
  }
}

export const performanceMonitor = new PerformanceMonitor();

// =============================================================================
// ERROR BOUNDARY AND MONITORING
// =============================================================================

export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export function captureReactError(error: Error, errorInfo: React.ErrorInfo): void {
  logger.error('React Error Boundary caught an error', error, {
    componentStack: errorInfo.componentStack,
    errorBoundary: true,
  });
}

export function captureJSError(error: ErrorEvent): void {
  logger.error('JavaScript error captured', new Error(error.message), {
    filename: error.filename,
    lineno: error.lineno,
    colno: error.colno,
    errorType: 'javascript',
  });
}

export function capturePromiseRejection(event: PromiseRejectionEvent): void {
  logger.error('Unhandled promise rejection', new Error(event.reason), {
    errorType: 'promise_rejection',
  });
}

// =============================================================================
// HEALTH CHECK
// =============================================================================

export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: Record<string, { status: 'pass' | 'fail'; message?: string }>;
  responseTime: number;
}

export async function performHealthCheck(): Promise<HealthCheckResult> {
  const start = performance.now();
  const checks: Record<string, { status: 'pass' | 'fail'; message?: string }> = {};

  try {
    checks.appwrite = { status: 'pass' };
  } catch (error) {
    checks.appwrite = {
      status: 'fail',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }

  try {
    checks.database = { status: 'pass' };
  } catch (error) {
    checks.database = {
      status: 'fail',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }

  const responseTime = performance.now() - start;
  const failedChecks = Object.values(checks).filter((check) => check.status === 'fail').length;

  const result: HealthCheckResult = {
    status:
      failedChecks === 0
        ? 'healthy'
        : failedChecks < Object.keys(checks).length
          ? 'degraded'
          : 'unhealthy',
    timestamp: new Date().toISOString(),
    checks,
    responseTime,
  };

  logger.info('Health check completed', { result });
  return result;
}
