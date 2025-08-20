// =============================================================================
// USER ANALYTICS
// =============================================================================

export interface UserEvent {
  event: string;
  timestamp: string;
  userId?: string;
  sessionId?: string;
  properties?: Record<string, unknown>;
  context?: Record<string, unknown>;
}

class Analytics {
  private events: UserEvent[] = [];
  private isProduction: boolean;

  constructor() {
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  track(
    event: string,
    properties?: Record<string, unknown>,
    context?: Record<string, unknown>,
  ): void {
    const userEvent: UserEvent = {
      event,
      timestamp: new Date().toISOString(),
      properties,
      context,
    };

    this.events.push(userEvent);

    if (this.isProduction) {
      this.sendEventToAnalyticsService(userEvent);
    } else {
      console.log(`[ANALYTICS] ${event}`, { properties, context });
    }
  }

  trackPageView(page: string, properties?: Record<string, unknown>): void {
    this.track('page_view', { page, ...properties });
  }

  trackAction(action: string, properties?: Record<string, unknown>): void {
    this.track('user_action', { action, ...properties });
  }

  trackError(error: Error, properties?: Record<string, unknown>): void {
    this.track('error', {
      error_message: error.message,
      error_stack: error.stack,
      ...properties,
    });
  }

  private async sendEventToAnalyticsService(event: UserEvent): Promise<void> {
    try {
      const analyticsEndpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;

      if (analyticsEndpoint) {
        await fetch(analyticsEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(event),
        });
      }
    } catch (error) {
      console.error('Failed to send event to analytics service:', error);
    }
  }
}

export const analytics = new Analytics();
