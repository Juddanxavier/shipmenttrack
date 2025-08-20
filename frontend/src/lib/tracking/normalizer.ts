/**
 * Unified Tracking Normalizer
 * Converts raw carrier API responses into a standardized format
 */

// Unified status enum for consistent tracking across all carriers
export enum TrackingStatus {
  LABEL_CREATED = 'label_created',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  EXCEPTION = 'exception',
}

// Unified tracking event interface
export interface UnifiedTrackingEvent {
  status: TrackingStatus;
  location: string;
  timestamp: string;
  description?: string;
}

// Unified tracking response schema
export interface UnifiedTrackingResponse {
  tracking_number: string;
  carrier: string;
  status: TrackingStatus;
  last_event: string;
  last_update: string;
  events: UnifiedTrackingEvent[];
  eta?: string;
  service_level?: string;
  address_from?: string;
  address_to?: string;
}

// Carrier-specific status mappings
export interface CarrierStatusMapping {
  [rawStatus: string]: TrackingStatus;
}

// Base normalizer interface
export interface CarrierNormalizer {
  carrier: string;
  statusMapping: CarrierStatusMapping;
  normalize(rawResponse: any): UnifiedTrackingResponse;
}

// Utility functions for handling missing data
export const normalizeUtils = {
  // Extract location from various formats
  extractLocation: (locationData: any): string => {
    if (typeof locationData === 'string') return locationData;
    if (locationData?.city && locationData?.state) {
      return `${locationData.city}, ${locationData.state}`;
    }
    if (locationData?.city) return locationData.city;
    if (locationData?.location) return locationData.location;
    return 'Unknown Location';
  },

  // Extract timestamp from various formats
  extractTimestamp: (timestampData: any): string => {
    if (typeof timestampData === 'string') {
      // Try to parse as ISO string
      const date = new Date(timestampData);
      if (!isNaN(date.getTime())) return date.toISOString();
    }
    if (timestampData instanceof Date) return timestampData.toISOString();
    return new Date().toISOString();
  },

  // Extract description from various formats
  extractDescription: (descriptionData: any): string => {
    if (typeof descriptionData === 'string') return descriptionData;
    if (descriptionData?.description) return descriptionData.description;
    if (descriptionData?.status_details) return descriptionData.status_details;
    return '';
  },

  // Get the most recent event
  getLastEvent: (events: UnifiedTrackingEvent[]): string => {
    if (events.length === 0) return 'No tracking information available';
    const lastEvent = events[0]; // Events are sorted newest first
    return `${lastEvent.status} - ${lastEvent.location}`;
  },
};
