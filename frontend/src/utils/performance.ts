import React from 'react';

/**
 * Production-grade performance monitoring utilities
 */

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
}

interface PerformanceData {
  metrics: PerformanceMetric[];
  userAgent: string;
  url: string;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private isEnabled: boolean;

  constructor() {
    this.isEnabled =
      process.env.NODE_ENV === 'production' ||
      process.env.NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING === 'true';
  }

  /**
   * Measure page load performance
   */
  measurePageLoad(): void {
    if (!this.isEnabled || typeof window === 'undefined') return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (!navigation) return;

    const metrics = [
      {
        name: 'DNS Lookup',
        value: navigation.domainLookupEnd - navigation.domainLookupStart,
        unit: 'ms',
      },
      {
        name: 'TCP Connection',
        value: navigation.connectEnd - navigation.connectStart,
        unit: 'ms',
      },
      {
        name: 'Server Response',
        value: navigation.responseEnd - navigation.requestStart,
        unit: 'ms',
      },
      {
        name: 'DOM Content Loaded',
        value: navigation.domContentLoadedEventEnd - navigation.fetchStart,
        unit: 'ms',
      },
      {
        name: 'Page Load Complete',
        value: navigation.loadEventEnd - navigation.fetchStart,
        unit: 'ms',
      },
    ];

    metrics.forEach((metric) => {
      this.addMetric(metric.name, metric.value, metric.unit);
    });

    // Report to analytics if available
    this.reportMetrics();
  }

  /**
   * Measure component render time
   */
  measureComponentRender(componentName: string, startTime: number): void {
    if (!this.isEnabled) return;

    const renderTime = performance.now() - startTime;
    this.addMetric(`${componentName} Render Time`, renderTime, 'ms');
  }

  /**
   * Measure API call performance
   */
  measureApiCall(url: string, startTime: number, endTime: number, success: boolean): void {
    if (!this.isEnabled) return;

    const duration = endTime - startTime;
    const metricName = `API Call - ${url}`;
    this.addMetric(metricName, duration, 'ms');

    if (!success) {
      this.addMetric(`${metricName} - Failed`, 1, 'count');
    }
  }

  /**
   * Measure memory usage
   */
  measureMemoryUsage(): void {
    if (!this.isEnabled || typeof (performance as any).memory === 'undefined') return;

    const memory = (performance as any).memory;
    this.addMetric('Memory Used', memory.usedJSHeapSize / 1024 / 1024, 'MB');
    this.addMetric('Memory Total', memory.totalJSHeapSize / 1024 / 1024, 'MB');
    this.addMetric('Memory Limit', memory.jsHeapSizeLimit / 1024 / 1024, 'MB');
  }

  /**
   * Add a custom metric
   */
  addMetric(name: string, value: number, unit: string): void {
    if (!this.isEnabled) return;

    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
    };

    this.metrics.push(metric);

    // Keep only last 100 metrics to prevent memory leaks
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }
  }

  /**
   * Get all metrics
   */
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  /**
   * Clear metrics
   */
  clearMetrics(): void {
    this.metrics = [];
  }

  /**
   * Report metrics to analytics
   */
  private reportMetrics(): void {
    if (!this.isEnabled || typeof window === 'undefined') return;

    const performanceData: PerformanceData = {
      metrics: this.getMetrics(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: Date.now(),
    };

    // Send to analytics service (example)
    if (process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT) {
      fetch(process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(performanceData),
      }).catch((error) => {
        console.warn('Failed to send performance data:', error);
      });
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('Performance Metrics');
      performanceData.metrics.forEach((metric) => {
        console.log(`${metric.name}: ${metric.value}${metric.unit}`);
      });
      console.groupEnd();
    }
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * React hook for measuring component performance
 */
export function usePerformanceMeasure(componentName: string) {
  const startTime = React.useRef(performance.now());

  React.useEffect(() => {
    performanceMonitor.measureComponentRender(componentName, startTime.current);
  }, [componentName]);
}

/**
 * Utility for measuring async operations
 */
export async function measureAsyncOperation<T>(
  operationName: string,
  operation: () => Promise<T>,
): Promise<T> {
  const startTime = performance.now();

  try {
    const result = await operation();
    const endTime = performance.now();
    performanceMonitor.addMetric(`${operationName} - Success`, endTime - startTime, 'ms');
    return result;
  } catch (error) {
    const endTime = performance.now();
    performanceMonitor.addMetric(`${operationName} - Failed`, endTime - startTime, 'ms');
    throw error;
  }
}

/**
 * Initialize performance monitoring
 */
export function initializePerformanceMonitoring(): void {
  if (typeof window === 'undefined') return;

  // Measure page load performance
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      performanceMonitor.measurePageLoad();
    });
  } else {
    performanceMonitor.measurePageLoad();
  }

  // Measure memory usage periodically
  if (process.env.NODE_ENV === 'production') {
    setInterval(() => {
      performanceMonitor.measureMemoryUsage();
    }, 30000); // Every 30 seconds
  }
}
