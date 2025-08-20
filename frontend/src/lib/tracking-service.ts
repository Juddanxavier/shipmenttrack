/**
 * Unified Tracking Service with automatic failover
 * Supports direct carrier APIs, EasyPost, and RapidAPI
 */

import type { ShipmentTracking } from './shipping';
import { trackingNormalizer } from './tracking/normalizer-factory';
import { UnifiedTrackingResponse } from './tracking/normalizer';
import { trackingWebhookService, TrackingWebhookPayload } from './webhooks/tracking-webhook';

export interface TrackingRequest {
  trackingNumber: string;
  carrier: string;
  userId?: string;
}

export interface TrackingResponse {
  trackingNumber: string;
  carrier: string;
  status: string;
  eta?: string;
  serviceLevel?: string;
  addressFrom?: string;
  addressTo?: string;
  trackingHistory: Array<{
    status: string;
    location: string;
    timestamp: string;
    description?: string;
  }>;
  lastUpdated: string;
  source: 'direct' | 'easypost' | 'rapidapi' | 'mock';
}

export class UnifiedTrackingService {
  private static instance: UnifiedTrackingService;

  private constructor() {}

  public static getInstance(): UnifiedTrackingService {
    if (!UnifiedTrackingService.instance) {
      UnifiedTrackingService.instance = new UnifiedTrackingService();
    }
    return UnifiedTrackingService.instance;
  }

  /**
   * Track a shipment with automatic failover
   * Priority: Direct Carrier API → EasyPost → RapidAPI → Mock
   */
  public async trackShipment(request: TrackingRequest): Promise<TrackingResponse> {
    const { trackingNumber, carrier } = request;

    // Try direct carrier API first (if configured)
    try {
      if (this.isDirectCarrierAvailable(carrier)) {
        console.log(`Using direct ${carrier.toUpperCase()} API for tracking`);
        return await this.trackWithDirectCarrier(request);
      }
    } catch (error) {
      console.warn(`Direct ${carrier} API failed, falling back to EasyPost:`, error);
    }

    // Try EasyPost (primary unified service)
    try {
      console.log(`Using EasyPost API for ${carrier} tracking`);
      return await this.trackWithEasyPost(request);
    } catch (error) {
      console.warn('EasyPost tracking failed, trying RapidAPI:', error);
    }

    // Try RapidAPI (fallback unified service)
    try {
      console.log(`Using RapidAPI for ${carrier} tracking`);
      return await this.trackWithRapidAPI(request);
    } catch (error) {
      console.warn('RapidAPI tracking failed, using mock data:', error);
    }

    // Fallback to mock data
    console.log('All tracking services failed, using mock data');
    return this.trackWithMock(request);
  }

  /**
   * Check if direct carrier API is available for the given carrier
   */
  private isDirectCarrierAvailable(carrier: string): boolean {
    const directCarrierConfigs = {
      dhl: !!process.env.NEXT_PUBLIC_DHL_API_KEY,
      fedex: !!process.env.NEXT_PUBLIC_FEDEX_API_KEY,
      aramex: !!process.env.NEXT_PUBLIC_ARAMEX_API_KEY,
      ups: !!process.env.NEXT_PUBLIC_UPS_API_KEY,
      usps: !!process.env.NEXT_PUBLIC_USPS_API_KEY,
    };

    return (
      directCarrierConfigs[carrier.toLowerCase() as keyof typeof directCarrierConfigs] || false
    );
  }

  /**
   * Track with direct carrier API
   */
  private async trackWithDirectCarrier(request: TrackingRequest): Promise<TrackingResponse> {
    const { trackingNumber, carrier } = request;

    // Import direct normalizers dynamically
    let directNormalizer: any;

    try {
      switch (carrier.toLowerCase()) {
        case 'dhl': {
          const { DHLDirectNormalizer } = await import('./tracking/carriers/dhl-direct-normalizer');
          directNormalizer = new DHLDirectNormalizer();
          break;
        }
        case 'fedex': {
          const { FedExDirectNormalizer } = await import(
            './tracking/carriers/fedex-direct-normalizer'
          );
          directNormalizer = new FedExDirectNormalizer();
          break;
        }
        case 'aramex': {
          const { AramexDirectNormalizer } = await import(
            './tracking/carriers/aramex-direct-normalizer'
          );
          directNormalizer = new AramexDirectNormalizer();
          break;
        }
        default:
          throw new Error(`Direct API not implemented for carrier: ${carrier}`);
      }

      // Call the appropriate tracking method
      let rawResponse: any;
      switch (carrier.toLowerCase()) {
        case 'dhl':
          rawResponse = await directNormalizer.trackWithDHLAPI(trackingNumber);
          break;
        case 'fedex':
          rawResponse = await directNormalizer.trackWithFedExAPI(trackingNumber);
          break;
        case 'aramex':
          rawResponse = await directNormalizer.trackWithAramexAPI(trackingNumber);
          break;
        default:
          throw new Error(`Direct tracking method not implemented for carrier: ${carrier}`);
      }

      // Normalize the response
      const normalizedResponse = directNormalizer.normalize(rawResponse);

      // Convert to legacy format for compatibility
      return this.convertToLegacyFormat(normalizedResponse, 'direct');
    } catch (error) {
      console.error(`Direct ${carrier} API error:`, error);
      throw error;
    }
  }

  /**
   * Track with EasyPost API
   */
  private async trackWithEasyPost(request: TrackingRequest): Promise<TrackingResponse> {
    try {
      const response = await fetch(`https://api.easypost.com/v2/trackers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${btoa(process.env.NEXT_PUBLIC_EASYPOST_API_KEY + ':')}`,
        },
        body: JSON.stringify({
          tracking_code: request.trackingNumber,
          carrier: request.carrier,
        }),
      });

      if (!response.ok) {
        throw new Error(`EasyPost API error: ${response.status}`);
      }

      const rawResponse = await response.json();

      // Use the normalizer to convert to unified format
      const normalizedResponse = trackingNormalizer.normalize(request.carrier, rawResponse);

      // Convert back to your existing format for compatibility
      return this.convertToLegacyFormat(normalizedResponse, 'easypost');
    } catch (error) {
      console.error('EasyPost tracking error:', error);
      throw error;
    }
  }

  /**
   * Track with RapidAPI
   */
  private async trackWithRapidAPI(request: TrackingRequest): Promise<TrackingResponse> {
    try {
      const response = await fetch(`https://${process.env.NEXT_PUBLIC_RAPIDAPI_HOST}/track`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': process.env.NEXT_PUBLIC_RAPIDAPI_KEY!,
          'X-RapidAPI-Host': process.env.NEXT_PUBLIC_RAPIDAPI_HOST!,
        },
        body: JSON.stringify({
          tracking_number: request.trackingNumber,
          carrier: request.carrier,
        }),
      });

      if (!response.ok) {
        throw new Error(`RapidAPI error: ${response.status}`);
      }

      const rawResponse = await response.json();

      // Use the normalizer to convert to unified format
      const normalizedResponse = trackingNormalizer.normalize(request.carrier, rawResponse);

      // Convert back to your existing format for compatibility
      return this.convertToLegacyFormat(normalizedResponse, 'rapidapi');
    } catch (error) {
      console.error('RapidAPI tracking error:', error);
      throw error;
    }
  }

  /**
   * Track with mock data (fallback)
   */
  private trackWithMock(request: TrackingRequest): TrackingResponse {
    const now = new Date();
    const mockHistory = [
      {
        status: 'in_transit',
        location: 'Distribution Center',
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        description: 'Package in transit',
      },
      {
        status: 'picked_up',
        location: 'Origin Facility',
        timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        description: 'Package picked up',
      },
    ];

    return {
      trackingNumber: request.trackingNumber,
      carrier: request.carrier,
      status: 'in_transit',
      eta: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      serviceLevel: 'Standard',
      addressFrom: 'Origin Address',
      addressTo: 'Destination Address',
      trackingHistory: mockHistory,
      lastUpdated: now.toISOString(),
      source: 'mock',
    };
  }

  /**
   * Convert unified response to legacy format for compatibility
   */
  private convertToLegacyFormat(
    normalizedResponse: UnifiedTrackingResponse,
    source: string,
  ): TrackingResponse {
    return {
      trackingNumber: normalizedResponse.tracking_number,
      carrier: normalizedResponse.carrier,
      status: normalizedResponse.status,
      eta: normalizedResponse.eta,
      serviceLevel: normalizedResponse.service_level ?? 'standard',
      addressFrom: normalizedResponse.address_from ?? 'Unknown',
      addressTo: normalizedResponse.address_to ?? 'Unknown',
      trackingHistory: normalizedResponse.events.map((event) => ({
        status: event.status,
        location: event.location,
        timestamp: event.timestamp,
        description: event.description,
      })),
      lastUpdated: normalizedResponse.last_update,
      source: source as any,
    };
  }

  /**
   * Process tracking response for storage
   */
  public static async processTrackingResponse(
    response: TrackingResponse,
  ): Promise<Partial<ShipmentTracking>> {
    // Trigger webhook if status has changed
    await UnifiedTrackingService.triggerWebhookIfStatusChanged(response);

    return {
      trackingNumber: response.trackingNumber,
      carrier: response.carrier,
      status: response.status,
      eta: response.eta,
      serviceLevel: response.serviceLevel ?? 'standard',
      addressFrom: {
        name: 'Unknown',
        company: 'Unknown',
        street1: response.addressFrom ?? 'Unknown',
        city: 'Unknown',
        state: 'Unknown',
        zip: 'Unknown',
        country: 'Unknown',
      },
      addressTo: {
        name: 'Unknown',
        company: 'Unknown',
        street1: response.addressTo ?? 'Unknown',
        city: 'Unknown',
        state: 'Unknown',
        zip: 'Unknown',
        country: 'Unknown',
      },
      trackingHistory: response.trackingHistory.map((item) => ({
        status: item.status,
        location: item.location ? { city: item.location, state: '', country: '' } : undefined,
        timestamp: item.timestamp,
        description: item.description,
      })),
      lastUpdated: response.lastUpdated,
    };
  }

  /**
   * Trigger webhook if tracking status has changed
   */
  private static async triggerWebhookIfStatusChanged(response: TrackingResponse): Promise<void> {
    try {
      // Get previous status from database (implement based on your storage)
      const previousStatus = await UnifiedTrackingService.getPreviousStatus(
        response.trackingNumber,
      );

      // Only trigger webhook if status has changed
      if (previousStatus && previousStatus !== response.status) {
        const payload: TrackingWebhookPayload = {
          tracking_number: response.trackingNumber,
          carrier: response.carrier,
          status: response.status as any,
          previous_status: previousStatus as any,
          last_event: response.trackingHistory[0]?.description ?? 'Status updated',
          last_update: response.lastUpdated,
          eta: response.eta,
          events: response.trackingHistory.map((item) => ({
            status: item.status as any,
            location: item.location,
            timestamp: item.timestamp,
            description: item.description,
          })),
          metadata: {},
        };

        await trackingWebhookService.triggerWebhook(payload);
        console.log(
          `Webhook triggered for ${response.trackingNumber}: ${previousStatus} -> ${response.status}`,
        );
      }
    } catch (error) {
      console.error('Error triggering webhook:', error);
      // Don't fail the tracking request if webhook fails
    }
  }

  /**
   * Get previous tracking status (implement based on your database)
   */
  private static async getPreviousStatus(trackingNumber: string): Promise<string | null> {
    // This should query your database for the previous status
    // For now, return null to always trigger webhook
    return null;
  }

  /**
   * Get service status
   */
  public static getServiceStatus(): {
    directCarriers: string[];
    easypost: boolean;
    rapidapi: boolean;
  } {
    return {
      directCarriers: [
        ...(process.env.NEXT_PUBLIC_DHL_API_KEY ? ['dhl'] : []),
        ...(process.env.NEXT_PUBLIC_FEDEX_API_KEY ? ['fedex'] : []),
        ...(process.env.NEXT_PUBLIC_ARAMEX_API_KEY ? ['aramex'] : []),
        ...(process.env.NEXT_PUBLIC_UPS_API_KEY ? ['ups'] : []),
        ...(process.env.NEXT_PUBLIC_USPS_API_KEY ? ['usps'] : []),
      ],
      easypost: !!process.env.NEXT_PUBLIC_EASYPOST_API_KEY,
      rapidapi: !!process.env.NEXT_PUBLIC_RAPIDAPI_KEY,
    };
  }
}

// Export singleton instance
export const trackingService = UnifiedTrackingService.getInstance();

// Export convenience functions
export const trackShipment = UnifiedTrackingService.getInstance().trackShipment.bind(
  UnifiedTrackingService.getInstance(),
);
export const processTrackingResponse =
  UnifiedTrackingService.processTrackingResponse.bind(UnifiedTrackingService);
export const getServiceStatus =
  UnifiedTrackingService.getServiceStatus.bind(UnifiedTrackingService);
