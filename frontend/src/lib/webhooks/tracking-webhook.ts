/**
 * Tracking Webhook System
 * Handles real-time status updates from carriers and internal tracking system
 */

import { TrackingStatus } from '../tracking/normalizer';

export interface TrackingWebhookPayload {
  tracking_number: string;
  carrier: string;
  status: TrackingStatus;
  previous_status?: TrackingStatus;
  last_event: string;
  last_update: string;
  eta?: string;
  events: Array<{
    status: TrackingStatus;
    location: string;
    timestamp: string;
    description?: string;
  }>;
  metadata?: {
    user_id?: string;
    order_id?: string;
    customer_email?: string;
    webhook_id?: string;
  };
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  events: TrackingStatus[];
  secret?: string;
  is_active: boolean;
  retry_count: number;
  max_retries: number;
  created_at: string;
  updated_at: string;
}

export interface WebhookDelivery {
  id: string;
  endpoint_id: string;
  tracking_number: string;
  status: 'pending' | 'delivered' | 'failed';
  response_code?: number;
  response_body?: string;
  retry_count: number;
  next_retry?: string;
  created_at: string;
  delivered_at?: string;
}

export class TrackingWebhookService {
  private static instance: TrackingWebhookService;
  private endpoints: Map<string, WebhookEndpoint> = new Map();
  private deliveryQueue: WebhookDelivery[] = [];

  private constructor() {
    this.loadEndpoints();
    this.startDeliveryWorker();
  }

  public static getInstance(): TrackingWebhookService {
    if (!TrackingWebhookService.instance) {
      TrackingWebhookService.instance = new TrackingWebhookService();
    }
    return TrackingWebhookService.instance;
  }

  /**
   * Register a new webhook endpoint
   */
  public async registerEndpoint(
    endpoint: Omit<WebhookEndpoint, 'id' | 'created_at' | 'updated_at'>,
  ): Promise<string> {
    const id = this.generateWebhookId();
    const now = new Date().toISOString();

    const newEndpoint: WebhookEndpoint = {
      ...endpoint,
      id,
      created_at: now,
      updated_at: now,
    };

    this.endpoints.set(id, newEndpoint);
    await this.saveEndpoints();

    console.log(`Webhook endpoint registered: ${id} -> ${endpoint.url}`);
    return id;
  }

  /**
   * Update an existing webhook endpoint
   */
  public async updateEndpoint(id: string, updates: Partial<WebhookEndpoint>): Promise<void> {
    const endpoint = this.endpoints.get(id);
    if (!endpoint) {
      throw new Error(`Webhook endpoint not found: ${id}`);
    }

    const updatedEndpoint: WebhookEndpoint = {
      ...endpoint,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    this.endpoints.set(id, updatedEndpoint);
    await this.saveEndpoints();

    console.log(`Webhook endpoint updated: ${id}`);
  }

  /**
   * Delete a webhook endpoint
   */
  public async deleteEndpoint(id: string): Promise<void> {
    const endpoint = this.endpoints.get(id);
    if (!endpoint) {
      throw new Error(`Webhook endpoint not found: ${id}`);
    }

    this.endpoints.delete(id);
    await this.saveEndpoints();

    console.log(`Webhook endpoint deleted: ${id}`);
  }

  /**
   * Get all webhook endpoints
   */
  public getEndpoints(): WebhookEndpoint[] {
    return Array.from(this.endpoints.values());
  }

  /**
   * Get webhook endpoint by ID
   */
  public getEndpoint(id: string): WebhookEndpoint | undefined {
    return this.endpoints.get(id);
  }

  /**
   * Trigger webhook for tracking status update
   */
  public async triggerWebhook(payload: TrackingWebhookPayload): Promise<void> {
    const relevantEndpoints = this.getRelevantEndpoints(payload.status);

    if (relevantEndpoints.length === 0) {
      console.log(`No webhook endpoints configured for status: ${payload.status}`);
      return;
    }

    console.log(`Triggering webhooks for ${relevantEndpoints.length} endpoints`);

    for (const endpoint of relevantEndpoints) {
      await this.queueWebhookDelivery(endpoint, payload);
    }
  }

  /**
   * Get endpoints that should receive this status update
   */
  private getRelevantEndpoints(status: TrackingStatus): WebhookEndpoint[] {
    return Array.from(this.endpoints.values()).filter(
      (endpoint) => endpoint.is_active && endpoint.events.includes(status),
    );
  }

  /**
   * Queue webhook delivery for processing
   */
  private async queueWebhookDelivery(
    endpoint: WebhookEndpoint,
    payload: TrackingWebhookPayload,
  ): Promise<void> {
    const delivery: WebhookDelivery = {
      id: this.generateDeliveryId(),
      endpoint_id: endpoint.id,
      tracking_number: payload.tracking_number,
      status: 'pending',
      retry_count: 0,
      created_at: new Date().toISOString(),
    };

    this.deliveryQueue.push(delivery);
    await this.saveDeliveryQueue();

    console.log(`Webhook queued for delivery: ${delivery.id} -> ${endpoint.url}`);
  }

  /**
   * Process webhook delivery queue
   */
  private async processDeliveryQueue(): Promise<void> {
    const pendingDeliveries = this.deliveryQueue.filter((d) => d.status === 'pending');

    for (const delivery of pendingDeliveries) {
      const endpoint = this.endpoints.get(delivery.endpoint_id);
      if (!endpoint) {
        console.warn(`Endpoint not found for delivery: ${delivery.id}`);
        continue;
      }

      try {
        await this.deliverWebhook(endpoint, delivery);
      } catch (error) {
        console.error(`Failed to deliver webhook ${delivery.id}:`, error);
        await this.handleDeliveryFailure(delivery, endpoint);
      }
    }
  }

  /**
   * Deliver webhook to endpoint
   */
  private async deliverWebhook(
    endpoint: WebhookEndpoint,
    delivery: WebhookDelivery,
  ): Promise<void> {
    const payload = await this.getPayloadForDelivery(delivery);
    if (!payload) {
      throw new Error(`No payload found for delivery: ${delivery.id}`);
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'AppShipment-Webhook/1.0',
      'X-Webhook-ID': delivery.id,
      'X-Tracking-Number': delivery.tracking_number,
      'X-Webhook-Timestamp': new Date().toISOString(),
    };

    // Add webhook secret if configured
    if (endpoint.secret) {
      const signature = this.generateSignature(payload, endpoint.secret);
      headers['X-Webhook-Signature'] = signature;
    }

    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      timeout: 10000, // 10 second timeout
    });

    if (response.ok) {
      await this.markDeliverySuccess(delivery, response.status, await response.text());
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  }

  /**
   * Handle delivery failure with retry logic
   */
  private async handleDeliveryFailure(
    delivery: WebhookDelivery,
    endpoint: WebhookEndpoint,
  ): Promise<void> {
    delivery.retry_count++;

    if (delivery.retry_count >= endpoint.max_retries) {
      await this.markDeliveryFailed(delivery, 'Max retries exceeded');
    } else {
      // Exponential backoff: 1s, 2s, 4s, 8s, 16s
      const delayMs = Math.pow(2, delivery.retry_count - 1) * 1000;
      delivery.next_retry = new Date(Date.now() + delayMs).toISOString();
      await this.saveDeliveryQueue();

      console.log(`Webhook ${delivery.id} scheduled for retry in ${delayMs}ms`);
    }
  }

  /**
   * Mark delivery as successful
   */
  private async markDeliverySuccess(
    delivery: WebhookDelivery,
    responseCode: number,
    responseBody: string,
  ): Promise<void> {
    delivery.status = 'delivered';
    delivery.response_code = responseCode;
    delivery.response_body = responseBody;
    delivery.delivered_at = new Date().toISOString();

    await this.saveDeliveryQueue();
    console.log(`Webhook delivered successfully: ${delivery.id}`);
  }

  /**
   * Mark delivery as failed
   */
  private async markDeliveryFailed(delivery: WebhookDelivery, reason: string): Promise<void> {
    delivery.status = 'failed';
    delivery.response_body = reason;

    await this.saveDeliveryQueue();
    console.log(`Webhook delivery failed: ${delivery.id} - ${reason}`);
  }

  /**
   * Generate webhook signature for security
   */
  private generateSignature(payload: any, secret: string): string {
    const crypto = require('crypto');
    const payloadString = JSON.stringify(payload);
    return crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  }

  /**
   * Get payload for delivery (implement based on your data storage)
   */
  private async getPayloadForDelivery(
    delivery: WebhookDelivery,
  ): Promise<TrackingWebhookPayload | null> {
    // This should fetch the actual tracking data from your database
    // For now, return a mock payload
    return {
      tracking_number: delivery.tracking_number,
      carrier: 'unknown',
      status: TrackingStatus.IN_TRANSIT,
      last_event: 'Package in transit',
      last_update: new Date().toISOString(),
      events: [],
      metadata: {
        webhook_id: delivery.id,
      },
    };
  }

  /**
   * Start background worker for processing deliveries
   */
  private startDeliveryWorker(): void {
    setInterval(async () => {
      try {
        await this.processDeliveryQueue();
      } catch (error) {
        console.error('Webhook delivery worker error:', error);
      }
    }, 5000); // Process every 5 seconds
  }

  /**
   * Load endpoints from storage
   */
  private async loadEndpoints(): Promise<void> {
    try {
      // Load from your database or file system
      // For now, load from localStorage in development
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('tracking_webhooks');
        if (stored) {
          const endpoints = JSON.parse(stored);
          this.endpoints = new Map(endpoints.map((e: WebhookEndpoint) => [e.id, e]));
        }
      }
    } catch (error) {
      console.error('Failed to load webhook endpoints:', error);
    }
  }

  /**
   * Save endpoints to storage
   */
  private async saveEndpoints(): Promise<void> {
    try {
      const endpoints = Array.from(this.endpoints.values());
      if (typeof window !== 'undefined') {
        localStorage.setItem('tracking_webhooks', JSON.stringify(endpoints));
      }
    } catch (error) {
      console.error('Failed to save webhook endpoints:', error);
    }
  }

  /**
   * Save delivery queue to storage
   */
  private async saveDeliveryQueue(): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('webhook_deliveries', JSON.stringify(this.deliveryQueue));
      }
    } catch (error) {
      console.error('Failed to save webhook deliveries:', error);
    }
  }

  /**
   * Generate unique webhook ID
   */
  private generateWebhookId(): string {
    return `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique delivery ID
   */
  private generateDeliveryId(): string {
    return `del_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get delivery statistics
   */
  public getDeliveryStats(): {
    total: number;
    pending: number;
    delivered: number;
    failed: number;
  } {
    const total = this.deliveryQueue.length;
    const pending = this.deliveryQueue.filter((d) => d.status === 'pending').length;
    const delivered = this.deliveryQueue.filter((d) => d.status === 'delivered').length;
    const failed = this.deliveryQueue.filter((d) => d.status === 'failed').length;

    return { total, pending, delivered, failed };
  }

  /**
   * Clean up old deliveries
   */
  public async cleanupOldDeliveries(daysToKeep: number = 30): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    this.deliveryQueue = this.deliveryQueue.filter((delivery) => {
      const deliveryDate = new Date(delivery.created_at);
      return deliveryDate > cutoffDate;
    });

    await this.saveDeliveryQueue();
    console.log(`Cleaned up webhook deliveries older than ${daysToKeep} days`);
  }
}

// Export singleton instance
export const trackingWebhookService = TrackingWebhookService.getInstance();

// Export convenience functions
export const registerWebhookEndpoint = TrackingWebhookService.getInstance().registerEndpoint.bind(
  TrackingWebhookService.getInstance(),
);
export const triggerTrackingWebhook = TrackingWebhookService.getInstance().triggerWebhook.bind(
  TrackingWebhookService.getInstance(),
);
export const getWebhookEndpoints = TrackingWebhookService.getInstance().getEndpoints.bind(
  TrackingWebhookService.getInstance(),
);
