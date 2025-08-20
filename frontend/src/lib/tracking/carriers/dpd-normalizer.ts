import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

export class DPDNormalizer implements CarrierNormalizer {
  carrier = 'dpd';

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
    order_created: TrackingStatus.LABEL_CREATED,
    picked_up: TrackingStatus.PICKED_UP,
    in_transit: TrackingStatus.IN_TRANSIT,
    out_for_delivery: TrackingStatus.OUT_FOR_DELIVERY,
    delivered: TrackingStatus.DELIVERED,
    exception: TrackingStatus.EXCEPTION,
    returned: TrackingStatus.EXCEPTION,
    pending: TrackingStatus.LABEL_CREATED,
    shipped: TrackingStatus.IN_TRANSIT,
    arrived_at_depot: TrackingStatus.IN_TRANSIT,
    departed_depot: TrackingStatus.IN_TRANSIT,
    delivery_attempted: TrackingStatus.EXCEPTION,
    label_created: TrackingStatus.LABEL_CREATED,
    pre_transit: TrackingStatus.LABEL_CREATED,
    transit: TrackingStatus.IN_TRANSIT,
    failure: TrackingStatus.EXCEPTION,
    unknown: TrackingStatus.EXCEPTION,
    arrived_at_destination: TrackingStatus.IN_TRANSIT,
    departed_facility: TrackingStatus.IN_TRANSIT,
    arrived_at_facility: TrackingStatus.IN_TRANSIT,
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
    const activities =
      rawResponse.tracking_history ||
      rawResponse.activities ||
      rawResponse.trackingEvents ||
      rawResponse.events ||
      rawResponse.trackEvents ||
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
