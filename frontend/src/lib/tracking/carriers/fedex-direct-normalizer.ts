import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

/**
 * Direct FedEx API Normalizer
 * Integrates directly with FedEx's tracking API
 *
 * FedEx API Documentation: https://developer.fedex.com/
 * FedEx Tracking API: https://developer.fedex.com/api/en-us/home/tracking.html
 */
export class FedExDirectNormalizer implements CarrierNormalizer {
  carrier = 'fedex';

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
    // FedEx API specific statuses
    label_created: TrackingStatus.LABEL_CREATED,
    picked_up: TrackingStatus.PICKED_UP,
    in_transit: TrackingStatus.IN_TRANSIT,
    out_for_delivery: TrackingStatus.OUT_FOR_DELIVERY,
    delivered: TrackingStatus.DELIVERED,
    exception: TrackingStatus.EXCEPTION,
    pending: TrackingStatus.LABEL_CREATED,
    shipped: TrackingStatus.IN_TRANSIT,
    arrived_at_destination: TrackingStatus.IN_TRANSIT,
    delivery_attempted: TrackingStatus.EXCEPTION,
    returned: TrackingStatus.EXCEPTION,
    pre_transit: TrackingStatus.LABEL_CREATED,
    transit: TrackingStatus.IN_TRANSIT,
    failure: TrackingStatus.EXCEPTION,
    unknown: TrackingStatus.EXCEPTION,
    departed_facility: TrackingStatus.IN_TRANSIT,
    arrived_at_facility: TrackingStatus.IN_TRANSIT,

    // FedEx specific statuses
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
   * Track shipment using FedEx's direct API
   */
  async trackWithFedExAPI(trackingNumber: string): Promise<any> {
    const fedexApiKey = process.env.NEXT_PUBLIC_FEDEX_API_KEY;
    const fedexApiUrl = process.env.NEXT_PUBLIC_FEDEX_API_URL || 'https://apis-sandbox.fedex.com';
    const fedexAccountNumber = process.env.NEXT_PUBLIC_FEDEX_ACCOUNT_NUMBER;

    if (!fedexApiKey) {
      throw new Error(
        'FedEx API key not configured. Set NEXT_PUBLIC_FEDEX_API_KEY in your environment variables.',
      );
    }

    if (!fedexAccountNumber) {
      throw new Error(
        'FedEx account number not configured. Set NEXT_PUBLIC_FEDEX_ACCOUNT_NUMBER in your environment variables.',
      );
    }

    try {
      // First, get OAuth token
      const tokenResponse = await fetch(`${fedexApiUrl}/oauth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: fedexApiKey,
          client_secret: process.env.NEXT_PUBLIC_FEDEX_CLIENT_SECRET || '',
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error(`FedEx OAuth error: ${tokenResponse.status}`);
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Then, track the shipment
      const trackingResponse = await fetch(`${fedexApiUrl}/track/v1/trackingnumbers`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-locale': 'en_US',
        },
        body: JSON.stringify({
          accountNumber: {
            value: fedexAccountNumber,
          },
          trackingInfo: [
            {
              trackingNumberInfo: {
                trackingNumber: trackingNumber,
              },
            },
          ],
          includeDetailedScans: true,
        }),
      });

      if (!trackingResponse.ok) {
        throw new Error(
          `FedEx API error: ${trackingResponse.status} ${trackingResponse.statusText}`,
        );
      }

      return await trackingResponse.json();
    } catch (error) {
      console.error('FedEx API tracking error:', error);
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
    // FedEx API specific event parsing
    const activities =
      rawResponse.tracking_history ||
      rawResponse.activities ||
      rawResponse.scanEvents ||
      rawResponse.events ||
      rawResponse.trackEvents ||
      rawResponse.output?.completeTrackResults?.[0]?.trackResults?.[0]?.scanEvents || // FedEx API format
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
