/**
 * Test file demonstrating the normalizer system
 * This file shows how to use the normalizer with example data
 */

import { trackingNormalizer } from './normalizer-factory';
import { TrackingStatus } from './normalizer';

// Example raw API responses from different carriers
const exampleResponses = {
  fedex: {
    tracking_number: '123456789012',
    tracking_history: [
      {
        status: 'in_transit',
        location: 'Memphis, TN',
        timestamp: '2024-01-15T10:30:00Z',
        description: 'Package in transit',
      },
      {
        status: 'picked_up',
        location: 'New York, NY',
        timestamp: '2024-01-14T15:45:00Z',
        description: 'Package picked up',
      },
    ],
    last_updated: '2024-01-15T10:30:00Z',
    eta: '2024-01-17T18:00:00Z',
    service_level: 'Ground',
  },

  dhl: {
    id: '987654321098',
    track_events: [
      {
        status: 'transit',
        location_info: 'Frankfurt, Germany',
        datetime: '2024-01-15T12:00:00Z',
        description: 'Package in transit',
      },
      {
        status: 'pre-transit',
        location_info: 'Berlin, Germany',
        datetime: '2024-01-14T09:00:00Z',
        description: 'Label created',
      },
    ],
    updated_at: '2024-01-15T12:00:00Z',
    estimated_delivery: '2024-01-18T17:00:00Z',
    service_type: 'Express',
  },

  ups: {
    trackingNumber: '1Z999AA1234567890',
    scanHistory: [
      {
        activityScan: 'in_transit',
        scanLocation: 'Louisville, KY',
        date: '2024-01-15T08:30:00Z',
        description: 'Package in transit',
      },
      {
        activityScan: 'origin_scan',
        scanLocation: 'New York, NY',
        date: '2024-01-14T16:20:00Z',
        description: 'Package picked up',
      },
    ],
    lastUpdate: '2024-01-15T08:30:00Z',
    estimatedDeliveryDate: '2024-01-16T20:00:00Z',
    serviceType: 'Ground',
  },
};

/**
 * Test the normalizer with different carriers
 */
export function testNormalizer() {
  console.log('🧪 Testing Tracking Normalizer System\n');

  // Test FedEx
  console.log('📦 Testing FedEx Normalizer:');
  try {
    const fedexNormalized = trackingNormalizer.normalize('fedex', exampleResponses.fedex);
    console.log('✅ FedEx normalized successfully');
    console.log('   Status:', fedexNormalized.status);
    console.log('   Last Event:', fedexNormalized.last_event);
    console.log('   Events Count:', fedexNormalized.events.length);
    console.log('   ETA:', fedexNormalized.eta);
    console.log('');
  } catch (error) {
    console.error('❌ FedEx normalization failed:', error);
  }

  // Test DHL
  console.log('📦 Testing DHL Normalizer:');
  try {
    const dhlNormalized = trackingNormalizer.normalize('dhl', exampleResponses.dhl);
    console.log('✅ DHL normalized successfully');
    console.log('   Status:', dhlNormalized.status);
    console.log('   Last Event:', dhlNormalized.last_event);
    console.log('   Events Count:', dhlNormalized.events.length);
    console.log('   ETA:', dhlNormalized.eta);
    console.log('');
  } catch (error) {
    console.error('❌ DHL normalization failed:', error);
  }

  // Test UPS
  console.log('📦 Testing UPS Normalizer:');
  try {
    const upsNormalized = trackingNormalizer.normalize('ups', exampleResponses.ups);
    console.log('✅ UPS normalized successfully');
    console.log('   Status:', upsNormalized.status);
    console.log('   Last Event:', upsNormalized.last_event);
    console.log('   Events Count:', upsNormalized.events.length);
    console.log('   ETA:', upsNormalized.eta);
    console.log('');
  } catch (error) {
    console.error('❌ UPS normalization failed:', error);
  }

  // Test unsupported carrier
  console.log('📦 Testing Unsupported Carrier:');
  try {
    trackingNormalizer.normalize('unsupported_carrier', {});
    console.log('❌ Should have thrown an error');
  } catch (error) {
    console.log('✅ Correctly rejected unsupported carrier');
    console.log('   Error:', error instanceof Error ? error.message : 'Unknown error');
    console.log('');
  }

  // Show supported carriers
  console.log('📋 Supported Carriers:');
  const supportedCarriers = trackingNormalizer.getRegisteredCarriers();
  supportedCarriers.forEach((carrier) => {
    console.log(`   ✅ ${carrier}`);
  });
  console.log('');

  // Test carrier support check
  console.log('🔍 Carrier Support Check:');
  console.log('   FedEx supported:', trackingNormalizer.isCarrierSupported('fedex'));
  console.log('   Unknown supported:', trackingNormalizer.isCarrierSupported('unknown'));
  console.log('');
}

/**
 * Test error handling with malformed data
 */
export function testErrorHandling() {
  console.log('🛡️ Testing Error Handling:\n');

  // Test with missing tracking number
  console.log('📦 Testing missing tracking number:');
  try {
    const malformedResponse = {
      tracking_history: [
        {
          status: 'in_transit',
          location: 'Test Location',
          timestamp: '2024-01-15T10:30:00Z',
        },
      ],
    };
    const normalized = trackingNormalizer.normalize('fedex', malformedResponse);
    console.log('✅ Handled missing tracking number gracefully');
    console.log('   Tracking Number:', normalized.tracking_number);
    console.log('');
  } catch (error) {
    console.error('❌ Failed to handle missing tracking number:', error);
  }

  // Test with invalid timestamp
  console.log('📦 Testing invalid timestamp:');
  try {
    const invalidTimestampResponse = {
      tracking_number: '123456789',
      tracking_history: [
        {
          status: 'in_transit',
          location: 'Test Location',
          timestamp: 'invalid-date',
        },
      ],
    };
    const normalized = trackingNormalizer.normalize('fedex', invalidTimestampResponse);
    console.log('✅ Handled invalid timestamp gracefully');
    console.log('   Timestamp:', normalized.events[0].timestamp);
    console.log('');
  } catch (error) {
    console.error('❌ Failed to handle invalid timestamp:', error);
  }

  // Test with empty tracking history
  console.log('📦 Testing empty tracking history:');
  try {
    const emptyHistoryResponse = {
      tracking_number: '123456789',
      tracking_history: [],
    };
    const normalized = trackingNormalizer.normalize('fedex', emptyHistoryResponse);
    console.log('✅ Handled empty tracking history gracefully');
    console.log('   Status:', normalized.status);
    console.log('   Last Event:', normalized.last_event);
    console.log('');
  } catch (error) {
    console.error('❌ Failed to handle empty tracking history:', error);
  }
}

/**
 * Test status mapping
 */
export function testStatusMapping() {
  console.log('🗺️ Testing Status Mapping:\n');

  const testStatuses = [
    'label_created',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'exception',
    'unknown_status',
  ];

  testStatuses.forEach((status) => {
    console.log(
      `   ${status} → ${TrackingStatus[status.toUpperCase() as keyof typeof TrackingStatus] || 'EXCEPTION'}`,
    );
  });
  console.log('');
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  testNormalizer();
  testErrorHandling();
  testStatusMapping();
}
