import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

/**
 * Direct DHL API Normalizer
 * Integrates directly with DHL's tracking API
 *
 * DHL API Documentation: https://developer.dhl.com/
 * DHL Tracking API: https://developer.dhl.com/api-reference/tracking
 */
export class DHLDirectNormalizer implements CarrierNormalizer {
  carrier = 'dhl';

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
    // DHL API specific statuses
    'pre-transit': TrackingStatus.LABEL_CREATED,
    transit: TrackingStatus.IN_TRANSIT,
    delivered: TrackingStatus.DELIVERED,
    failure: TrackingStatus.EXCEPTION,
    unknown: TrackingStatus.EXCEPTION,
    returned: TrackingStatus.EXCEPTION,
    out_for_delivery: TrackingStatus.OUT_FOR_DELIVERY,
    picked_up: TrackingStatus.PICKED_UP,
    label_created: TrackingStatus.LABEL_CREATED,
    in_transit: TrackingStatus.IN_TRANSIT,
    exception: TrackingStatus.EXCEPTION,
    pending: TrackingStatus.LABEL_CREATED,
    shipped: TrackingStatus.IN_TRANSIT,
    arrived_at_destination: TrackingStatus.IN_TRANSIT,
    departed_facility: TrackingStatus.IN_TRANSIT,

    // DHL specific statuses
    shipment_picked_up: TrackingStatus.PICKED_UP,
    shipment_in_transit: TrackingStatus.IN_TRANSIT,
    shipment_delivered: TrackingStatus.DELIVERED,
    shipment_exception: TrackingStatus.EXCEPTION,
    shipment_returned: TrackingStatus.EXCEPTION,
  };

  /**
   * Track shipment using DHL's direct API
   */
  async trackWithDHLAPI(trackingNumber: string): Promise<any> {
    const dhlApiKey = process.env.NEXT_PUBLIC_DHL_API_KEY;
    const dhlApiUrl =
      process.env.NEXT_PUBLIC_DHL_API_URL || 'https://api-test.dhl.com/parcel/de/v1';

    if (!dhlApiKey) {
      throw new Error(
        'DHL API key not configured. Set NEXT_PUBLIC_DHL_API_KEY in your environment variables.',
      );
    }

    try {
      const response = await fetch(`${dhlApiUrl}/tracking?trackingNumber=${trackingNumber}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${dhlApiKey}`,
          'Content-Type': 'application/json',
          'DHL-API-Key': dhlApiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`DHL API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('DHL API tracking error:', error);
      throw error;
    }
  }

  normalize(rawResponse: any): UnifiedTrackingResponse {
    const events = this.parseEvents(rawResponse);
    const status = this.determineStatus(events);
    const lastEvent = normalizeUtils.getLastEvent(events);

    return {
      tracking_number:
        rawResponse.tracking_number || rawResponse.id || rawResponse.trackingNumber || '',
      carrier: this.carrier,
      status,
      last_event: lastEvent,
      last_update: normalizeUtils.extractTimestamp(
        rawResponse.last_updated || rawResponse.updated_at || rawResponse.lastUpdate,
      ),
      events,
      eta: rawResponse.eta || rawResponse.estimated_delivery || rawResponse.estimatedDeliveryDate,
      service_level:
        rawResponse.service_level || rawResponse.service_type || rawResponse.serviceType,
      address_from: this.formatAddress(rawResponse.address_from || rawResponse.shipper_address),
      address_to: this.formatAddress(rawResponse.address_to || rawResponse.recipient_address),
    };
  }

  private parseEvents(rawResponse: any): any[] {
    // DHL API specific event parsing
    const activities =
      rawResponse.tracking_history ||
      rawResponse.activities ||
      rawResponse.events ||
      rawResponse.track_events ||
      rawResponse.scanHistory ||
      rawResponse.shipments?.[0]?.events || // DHL API format
      [];

    return activities
      .map((activity: any) => ({
        status: this.mapStatus(activity.status || activity.status_code || activity.eventType),
        location: normalizeUtils.extractLocation(
          activity.location || activity.location_info || activity.scanLocation,
        ),
        timestamp: normalizeUtils.extractTimestamp(
          activity.timestamp || activity.datetime || activity.date,
        ),
        description: normalizeUtils.extractDescription(activity),
      }))
      .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  private mapStatus(rawStatus: string): TrackingStatus {
    const normalizedStatus = this.statusMapping[rawStatus.toLowerCase()];
    return normalizedStatus || TrackingStatus.EXCEPTION;
  }

  private determineStatus(events: any[]): TrackingStatus {
    if (events.length === 0) return TrackingStatus.EXCEPTION;
    return events[0].status;
  }

  private formatAddress(addressData: any): string {
    if (typeof addressData === 'string') return addressData;
    if (!addressData) return 'Unknown Address';

    const parts = [
      addressData.name,
      addressData.company,
      addressData.street1,
      addressData.city,
      addressData.state,
      addressData.zip,
      addressData.country,
    ].filter(Boolean);

    return parts.join(', ');
  }
}
