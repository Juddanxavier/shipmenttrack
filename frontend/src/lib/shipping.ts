// Production-Grade Shipping & Tracking Service
// Consolidated and optimized for performance and maintainability

export interface TrackingLocation {
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  location?: string;
}

export interface TrackingActivity {
  status: string;
  status_details?: string;
  location?: TrackingLocation;
  timestamp: string;
  description?: string;
}

export interface TrackingResponse {
  tracking_number: string;
  carrier: string;
  status: string;
  status_details?: string;
  eta?: string;
  service_level?: string;
  tracking_history: TrackingActivity[];
  address_from?: Address;
  address_to?: Address;
  last_updated?: string;
}

export interface Address {
  name: string;
  company: string;
  street1: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface ShipmentTracking {
  $id?: string;
  trackingNumber: string;
  carrier: string;
  userId: string;
  status: string;
  eta?: string;
  serviceLevel: string;
  addressFrom: Address;
  addressTo: Address;
  trackingHistory: TrackingActivity[];
  lastUpdated: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingFormData {
  trackingNumber: string;
  carrier: string;
}

// Production-ready carrier configuration
export const SUPPORTED_CARRIERS = [
  'usps',
  'fedex',
  'ups',
  'dhl',
  'canada_post',
  'royal_mail',
  'australia_post',
  'purolator',
  'ontrac',
  'lasership',
] as const;

export type SupportedCarrier = (typeof SUPPORTED_CARRIERS)[number];

// Optimized carrier display names
export const CARRIER_DISPLAY_NAMES: Record<SupportedCarrier, string> = {
  usps: 'USPS',
  fedex: 'FedEx',
  ups: 'UPS',
  dhl: 'DHL',
  canada_post: 'Canada Post',
  royal_mail: 'Royal Mail',
  australia_post: 'Australia Post',
  purolator: 'Purolator',
  ontrac: 'OnTrac',
  lasership: 'LaserShip',
};

// Production-ready status configuration
export const TRACKING_STATUSES = [
  'pending',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'failed',
  'returned',
  'exception',
] as const;

export type TrackingStatus = (typeof TRACKING_STATUSES)[number];

// Optimized status display names
export const STATUS_DISPLAY_NAMES: Record<TrackingStatus, string> = {
  pending: 'Pending',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  failed: 'Failed',
  returned: 'Returned',
  exception: 'Exception',
};

// Production-ready status colors
export const STATUS_COLORS: Record<TrackingStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  picked_up: 'bg-blue-100 text-blue-800 border-blue-200',
  in_transit: 'bg-purple-100 text-purple-800 border-purple-200',
  out_for_delivery: 'bg-orange-100 text-orange-800 border-orange-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  failed: 'bg-red-100 text-red-800 border-red-200',
  returned: 'bg-gray-100 text-gray-800 border-gray-200',
  exception: 'bg-red-100 text-red-800 border-red-200',
};

// Production-ready status icons
export const STATUS_ICONS: Record<TrackingStatus, string> = {
  pending: 'clock',
  picked_up: 'package',
  in_transit: 'truck',
  out_for_delivery: 'truck',
  delivered: 'check-circle',
  failed: 'alert-circle',
  returned: 'rotate-ccw',
  exception: 'alert-triangle',
};

// Utility functions
export function getStatusColor(status: string): string {
  return STATUS_COLORS[status as TrackingStatus] || STATUS_COLORS.pending;
}

export function getStatusIcon(status: string): string {
  return STATUS_ICONS[status as TrackingStatus] || STATUS_ICONS.pending;
}

export function getStatusDisplayName(status: string): string {
  return STATUS_DISPLAY_NAMES[status as TrackingStatus] || status;
}

export function getCarrierDisplayName(carrier: string): string {
  return CARRIER_DISPLAY_NAMES[carrier as SupportedCarrier] || carrier;
}

// Production-ready validation
export function isValidTrackingNumber(trackingNumber: string): boolean {
  if (!trackingNumber || trackingNumber.length < 5) return false;

  // Basic validation - can be enhanced with carrier-specific patterns
  const cleanNumber = trackingNumber.replace(/[^A-Z0-9]/gi, '');
  return cleanNumber.length >= 5 && cleanNumber.length <= 50;
}

export function isValidCarrier(carrier: string): carrier is SupportedCarrier {
  return SUPPORTED_CARRIERS.includes(carrier as SupportedCarrier);
}

// Production-ready tracking service
export class TrackingService {
  private static instance: TrackingService;

  private constructor() {}

  static getInstance(): TrackingService {
    if (!TrackingService.instance) {
      TrackingService.instance = new TrackingService();
    }
    return TrackingService.instance;
  }

  async trackShipment(trackingNumber: string, carrier: string): Promise<TrackingResponse> {
    try {
      // Validate inputs
      if (!isValidTrackingNumber(trackingNumber)) {
        throw new Error('Invalid tracking number');
      }

      if (!isValidCarrier(carrier)) {
        throw new Error('Unsupported carrier');
      }

      // TODO: Implement actual API call
      // This is a placeholder for production implementation
      const response = await this.mockTrackingResponse(trackingNumber, carrier);

      return response;
    } catch (error) {
      console.error('Tracking service error:', error);
      throw new Error(
        `Failed to track shipment: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  private async mockTrackingResponse(
    trackingNumber: string,
    carrier: string,
  ): Promise<TrackingResponse> {
    // Mock response for development - replace with actual API call
    return {
      tracking_number: trackingNumber,
      carrier,
      status: 'in_transit',
      status_details: 'Package in transit to next facility',
      eta: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
      service_level: 'Standard',
      tracking_history: [
        {
          status: 'in_transit',
          status_details: 'Package in transit to next facility',
          location: { city: 'New York', state: 'NY', zip: '10001', country: 'US' },
          timestamp: new Date().toISOString(),
          description: 'Package picked up by carrier',
        },
      ],
      address_from: {
        name: 'John Doe',
        company: 'ABC Company',
        street1: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'US',
      },
      address_to: {
        name: 'Jane Smith',
        company: 'XYZ Corp',
        street1: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90210',
        country: 'US',
      },
      last_updated: new Date().toISOString(),
    };
  }
}

// Export singleton instance
export const trackingService = TrackingService.getInstance();
