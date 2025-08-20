import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

/**
 * Example: New Carrier Normalizer
 * This demonstrates how to add a new carrier to the tracking system
 *
 * To use this:
 * 1. Replace 'new_carrier' with your actual carrier name
 * 2. Update the statusMapping with your carrier's specific status strings
 * 3. Implement the normalize method according to your carrier's API response format
 * 4. Register the normalizer in the factory
 */

export class NewCarrierNormalizer implements CarrierNormalizer {
  carrier = 'new_carrier'; // Replace with actual carrier name

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
    // Map your carrier's status strings to unified statuses
    carrier_specific_status_1: TrackingStatus.LABEL_CREATED,
    carrier_specific_status_2: TrackingStatus.PICKED_UP,
    carrier_specific_status_3: TrackingStatus.IN_TRANSIT,
    carrier_specific_status_4: TrackingStatus.OUT_FOR_DELIVERY,
    carrier_specific_status_5: TrackingStatus.DELIVERED,
    carrier_specific_status_6: TrackingStatus.EXCEPTION,

    // Common fallbacks
    label_created: TrackingStatus.LABEL_CREATED,
    pre_transit: TrackingStatus.LABEL_CREATED,
    picked_up: TrackingStatus.PICKED_UP,
    in_transit: TrackingStatus.IN_TRANSIT,
    out_for_delivery: TrackingStatus.OUT_FOR_DELIVERY,
    delivered: TrackingStatus.DELIVERED,
    exception: TrackingStatus.EXCEPTION,
    returned: TrackingStatus.EXCEPTION,
    pending: TrackingStatus.LABEL_CREATED,
    shipped: TrackingStatus.IN_TRANSIT,
    transit: TrackingStatus.IN_TRANSIT,
    failure: TrackingStatus.EXCEPTION,
    unknown: TrackingStatus.EXCEPTION,
  };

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
    // Adapt this to match your carrier's API response structure
    const activities =
      rawResponse.tracking_history ||
      rawResponse.activities ||
      rawResponse.events ||
      rawResponse.trackEvents ||
      rawResponse.scanHistory ||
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

/**
 * To register this new carrier normalizer, add this to your application startup:
 *
 * import { trackingNormalizer } from '@/lib/tracking/normalizer-factory';
 * import { NewCarrierNormalizer } from '@/lib/tracking/carriers/example-new-carrier-normalizer';
 *
 * // Register the new normalizer
 * trackingNormalizer.registerNormalizer(new NewCarrierNormalizer());
 */
