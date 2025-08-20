import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

/**
 * Direct Aramex API Normalizer
 * Integrates directly with Aramex's tracking API
 *
 * Aramex API Documentation: https://www.aramex.com/ae/en/developers
 * Aramex Tracking API: https://www.aramex.com/ae/en/developers/tracking-api
 */
export class AramexDirectNormalizer implements CarrierNormalizer {
  carrier = 'aramex';

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
    // Aramex API specific statuses
    shipment_info_sent: TrackingStatus.LABEL_CREATED,
    picked_up: TrackingStatus.PICKED_UP,
    in_transit: TrackingStatus.IN_TRANSIT,
    out_for_delivery: TrackingStatus.OUT_FOR_DELIVERY,
    delivered: TrackingStatus.DELIVERED,
    exception: TrackingStatus.EXCEPTION,
    returned: TrackingStatus.EXCEPTION,
    pending: TrackingStatus.LABEL_CREATED,
    shipped: TrackingStatus.IN_TRANSIT,
    arrived_at_destination: TrackingStatus.IN_TRANSIT,
    delivery_attempted: TrackingStatus.EXCEPTION,
    label_created: TrackingStatus.LABEL_CREATED,
    pre_transit: TrackingStatus.LABEL_CREATED,
    transit: TrackingStatus.IN_TRANSIT,
    failure: TrackingStatus.EXCEPTION,
    unknown: TrackingStatus.EXCEPTION,
    departed_facility: TrackingStatus.IN_TRANSIT,
    arrived_at_facility: TrackingStatus.IN_TRANSIT,

    // Aramex specific statuses
    shipment_picked_up: TrackingStatus.PICKED_UP,
    shipment_in_transit: TrackingStatus.IN_TRANSIT,
    shipment_delivered: TrackingStatus.DELIVERED,
    shipment_exception: TrackingStatus.EXCEPTION,
    shipment_returned: TrackingStatus.EXCEPTION,
    package_picked_up: TrackingStatus.PICKED_UP,
    package_in_transit: TrackingStatus.IN_TRANSIT,
    package_delivered: TrackingStatus.DELIVERED,
    package_exception: TrackingStatus.EXCEPTION,
  };

  /**
   * Track shipment using Aramex's direct API
   */
  async trackWithAramexAPI(trackingNumber: string): Promise<any> {
    const aramexApiKey = process.env.NEXT_PUBLIC_ARAMEX_API_KEY;
    const aramexApiUrl =
      process.env.NEXT_PUBLIC_ARAMEX_API_URL ||
      'https://ws.aramex.net/ShippingAPI.V2/Tracking/Service_1_0.svc/json';
    const aramexUsername = process.env.NEXT_PUBLIC_ARAMEX_USERNAME;
    const aramexPassword = process.env.NEXT_PUBLIC_ARAMEX_PASSWORD;
    const aramexAccountNumber = process.env.NEXT_PUBLIC_ARAMEX_ACCOUNT_NUMBER;

    if (!aramexApiKey) {
      throw new Error(
        'Aramex API key not configured. Set NEXT_PUBLIC_ARAMEX_API_KEY in your environment variables.',
      );
    }

    if (!aramexUsername || !aramexPassword) {
      throw new Error(
        'Aramex credentials not configured. Set NEXT_PUBLIC_ARAMEX_USERNAME and NEXT_PUBLIC_ARAMEX_PASSWORD in your environment variables.',
      );
    }

    try {
      const response = await fetch(aramexApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aramexApiKey}`,
        },
        body: JSON.stringify({
          ClientInfo: {
            UserName: aramexUsername,
            Password: aramexPassword,
            Version: '1.0',
            AccountNumber: aramexAccountNumber,
            AccountPin: process.env.NEXT_PUBLIC_ARAMEX_ACCOUNT_PIN,
            AccountEntity: process.env.NEXT_PUBLIC_ARAMEX_ACCOUNT_ENTITY || 'BOM',
            AccountCountryCode: process.env.NEXT_PUBLIC_ARAMEX_ACCOUNT_COUNTRY_CODE || 'IN',
          },
          Transaction: {
            Reference1: trackingNumber,
            Reference2: '',
            Reference3: '',
            Reference4: '',
            Reference5: '',
          },
          Shipments: [trackingNumber],
        }),
      });

      if (!response.ok) {
        throw new Error(`Aramex API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Aramex API tracking error:', error);
      throw error;
    }
  }

  normalize(rawResponse: any): UnifiedTrackingResponse {
    const events = this.parseEvents(rawResponse);
    const status = this.determineStatus(events);
    const lastEvent = normalizeUtils.getLastEvent(events);

    return {
      tracking_number:
        rawResponse.tracking_number || rawResponse.trackingNumber || rawResponse.id || '',
      carrier: this.carrier,
      status,
      last_event: lastEvent,
      last_update: normalizeUtils.extractTimestamp(
        rawResponse.last_updated || rawResponse.lastUpdate || rawResponse.updated_at,
      ),
      events,
      eta: rawResponse.eta || rawResponse.estimatedDeliveryDate || rawResponse.estimated_delivery,
      service_level:
        rawResponse.service_level || rawResponse.serviceType || rawResponse.service_type,
      address_from: this.formatAddress(rawResponse.address_from || rawResponse.shipper_address),
      address_to: this.formatAddress(rawResponse.address_to || rawResponse.recipient_address),
    };
  }

  private parseEvents(rawResponse: any): any[] {
    // Aramex API specific event parsing
    const activities =
      rawResponse.tracking_history ||
      rawResponse.activities ||
      rawResponse.shipmentTracking ||
      rawResponse.events ||
      rawResponse.trackEvents ||
      rawResponse.TrackingResult?.Value?.TrackingDetails || // Aramex API format
      [];

    return activities
      .map((activity: any) => ({
        status: this.mapStatus(activity.status || activity.eventType || activity.status_code),
        location: normalizeUtils.extractLocation(
          activity.location || activity.scanLocation || activity.location_info,
        ),
        timestamp: normalizeUtils.extractTimestamp(
          activity.timestamp || activity.date || activity.datetime,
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
