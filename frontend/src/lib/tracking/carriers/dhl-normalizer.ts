import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

export class DHLNormalizer implements CarrierNormalizer {
  carrier = 'dhl';

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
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
  };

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
    const activities =
      rawResponse.tracking_history ||
      rawResponse.activities ||
      rawResponse.events ||
      rawResponse.track_events ||
      rawResponse.scanHistory ||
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
