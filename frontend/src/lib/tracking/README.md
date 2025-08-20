# Tracking Normalizer System

A comprehensive normalizer layer that converts raw carrier API responses into a unified tracking format for your white-label parcel tracking system.

## Overview

The normalizer system provides:

- **Unified Schema**: All carriers output the same format regardless of their raw API structure
- **Extensible Design**: Easy to add new carriers by implementing the `CarrierNormalizer` interface
- **Graceful Error Handling**: Missing fields are handled with sensible defaults
- **Type Safety**: Full TypeScript support with proper interfaces and enums
- **Backward Compatibility**: Integrates seamlessly with your existing tracking service

## Architecture

```
Raw Carrier API Response → Carrier Normalizer → Unified Tracking Response → Legacy Format (for compatibility)
```

### Core Components

1. **`normalizer.ts`** - Core interfaces, enums, and utility functions
2. **`normalizer-factory.ts`** - Factory pattern for managing carrier normalizers
3. **`carriers/`** - Directory containing carrier-specific normalizers
4. **Integration with `tracking-service.ts`** - Seamless integration with existing failover system

## Unified Tracking Schema

All carriers output data in this unified format:

```typescript
interface UnifiedTrackingResponse {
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
```

### Tracking Status Enum

```typescript
enum TrackingStatus {
  LABEL_CREATED = 'label_created',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  EXCEPTION = 'exception',
}
```

## Supported Carriers

Currently supported carriers:

- **DHL** (`dhl`) - International shipping
- **FedEx** (`fedex`) - US and international shipping
- **UPS** (`ups`) - US and international shipping
- **USPS** (`usps`) - US postal service
- **Aramex** (`aramex`) - Middle East and international shipping
- **DPD** (`dpd`) - European shipping

## Usage

### Basic Usage

```typescript
import { trackingNormalizer } from '@/lib/tracking/normalizer-factory';

// Normalize a raw carrier response
const rawResponse = await fetchCarrierData(trackingNumber, carrier);
const normalizedResponse = trackingNormalizer.normalize(carrier, rawResponse);

console.log(normalizedResponse);
// Output: Unified tracking data in consistent format
```

### Integration with Existing Tracking Service

The normalizer is already integrated with your `UnifiedTrackingService`. When you call:

```typescript
const trackingResponse = await UnifiedTrackingService.trackShipment({
  trackingNumber: '1234567890',
  carrier: 'fedex',
});
```

The system automatically:

1. Fetches raw data from the carrier API
2. Normalizes it using the appropriate carrier normalizer
3. Converts it to your legacy format for compatibility
4. Returns the result

### Check Supported Carriers

```typescript
import { trackingNormalizer } from '@/lib/tracking/normalizer-factory';

// Get all registered carriers
const carriers = trackingNormalizer.getRegisteredCarriers();
console.log(carriers); // ['dhl', 'fedex', 'ups', 'usps', 'aramex', 'dpd']

// Check if a carrier is supported
const isSupported = trackingNormalizer.isCarrierSupported('fedex');
console.log(isSupported); // true
```

## Adding New Carriers

### Step 1: Create Carrier Normalizer

Create a new file in `carriers/` directory:

```typescript
// carriers/my-carrier-normalizer.ts
import {
  CarrierNormalizer,
  TrackingStatus,
  UnifiedTrackingResponse,
  normalizeUtils,
} from '../normalizer';

export class MyCarrierNormalizer implements CarrierNormalizer {
  carrier = 'my_carrier';

  statusMapping: { [rawStatus: string]: TrackingStatus } = {
    // Map your carrier's status strings to unified statuses
    my_carrier_status_1: TrackingStatus.LABEL_CREATED,
    my_carrier_status_2: TrackingStatus.PICKED_UP,
    my_carrier_status_3: TrackingStatus.IN_TRANSIT,
    my_carrier_status_4: TrackingStatus.OUT_FOR_DELIVERY,
    my_carrier_status_5: TrackingStatus.DELIVERED,
    my_carrier_status_6: TrackingStatus.EXCEPTION,

    // Common fallbacks
    label_created: TrackingStatus.LABEL_CREATED,
    picked_up: TrackingStatus.PICKED_UP,
    in_transit: TrackingStatus.IN_TRANSIT,
    out_for_delivery: TrackingStatus.OUT_FOR_DELIVERY,
    delivered: TrackingStatus.DELIVERED,
    exception: TrackingStatus.EXCEPTION,
  };

  normalize(rawResponse: any): UnifiedTrackingResponse {
    const events = this.parseEvents(rawResponse);
    const status = this.determineStatus(events);
    const lastEvent = normalizeUtils.getLastEvent(events);

    return {
      tracking_number: rawResponse.tracking_number || '',
      carrier: this.carrier,
      status,
      last_event: lastEvent,
      last_update: normalizeUtils.extractTimestamp(rawResponse.last_updated),
      events,
      eta: rawResponse.eta,
      service_level: rawResponse.service_level,
      address_from: this.formatAddress(rawResponse.address_from),
      address_to: this.formatAddress(rawResponse.address_to),
    };
  }

  private parseEvents(rawResponse: any): any[] {
    // Adapt this to match your carrier's API response structure
    const activities = rawResponse.tracking_history || rawResponse.events || [];

    return activities
      .map((activity: any) => ({
        status: this.mapStatus(activity.status),
        location: normalizeUtils.extractLocation(activity.location),
        timestamp: normalizeUtils.extractTimestamp(activity.timestamp),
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
```

### Step 2: Register the Normalizer

Add your normalizer to the factory:

```typescript
// In your application startup or where you initialize the tracking service
import { trackingNormalizer } from '@/lib/tracking/normalizer-factory';
import { MyCarrierNormalizer } from '@/lib/tracking/carriers/my-carrier-normalizer';

// Register the new normalizer
trackingNormalizer.registerNormalizer(new MyCarrierNormalizer());
```

### Step 3: Use the New Carrier

Now you can use your new carrier just like any other:

```typescript
const trackingResponse = await UnifiedTrackingService.trackShipment({
  trackingNumber: '1234567890',
  carrier: 'my_carrier',
});
```

## Utility Functions

The `normalizeUtils` object provides helpful functions for handling missing data:

### `extractLocation(locationData: any): string`

Handles various location data formats and returns a consistent string.

### `extractTimestamp(timestampData: any): string`

Converts various timestamp formats to ISO strings.

### `extractDescription(descriptionData: any): string`

Extracts description from various data structures.

### `getLastEvent(events: UnifiedTrackingEvent[]): string`

Creates a human-readable summary of the most recent tracking event.

## Error Handling

The normalizer system includes robust error handling:

1. **Missing Fields**: Graceful fallbacks for missing data
2. **Invalid Status**: Unknown statuses default to `EXCEPTION`
3. **Invalid Timestamps**: Invalid dates default to current time
4. **Missing Locations**: Unknown locations default to "Unknown Location"
5. **Empty Responses**: Empty tracking history defaults to exception status

## Testing

### Test a Normalizer

```typescript
import { MyCarrierNormalizer } from './carriers/my-carrier-normalizer';

const normalizer = new MyCarrierNormalizer();
const mockResponse = {
  tracking_number: '1234567890',
  tracking_history: [
    {
      status: 'my_carrier_status_3',
      location: 'New York, NY',
      timestamp: '2024-01-15T10:30:00Z',
      description: 'Package in transit',
    },
  ],
  last_updated: '2024-01-15T10:30:00Z',
};

const normalized = normalizer.normalize(mockResponse);
console.log(normalized.status); // 'in_transit'
```

### Test the Factory

```typescript
import { trackingNormalizer } from './normalizer-factory';

// Check if carrier is supported
console.log(trackingNormalizer.isCarrierSupported('fedex')); // true
console.log(trackingNormalizer.isCarrierSupported('unknown')); // false

// Get all supported carriers
console.log(trackingNormalizer.getRegisteredCarriers());
```

## Best Practices

1. **Status Mapping**: Always include common fallback statuses in your mapping
2. **Error Handling**: Use the utility functions for consistent error handling
3. **Testing**: Test your normalizer with various API response formats
4. **Documentation**: Document any carrier-specific quirks in your normalizer
5. **Validation**: Validate that your normalizer handles edge cases gracefully

## Troubleshooting

### Common Issues

1. **Status not mapping correctly**: Check your `statusMapping` object and ensure all status strings are lowercase
2. **Missing events**: Verify your `parseEvents` method handles the correct response structure
3. **Timestamp errors**: Use `normalizeUtils.extractTimestamp()` for consistent timestamp handling
4. **Location formatting**: Use `normalizeUtils.extractLocation()` for consistent location strings

### Debug Mode

Enable debug logging to see normalization details:

```typescript
// Add this to your normalizer for debugging
console.log('Raw response:', rawResponse);
console.log('Parsed events:', events);
console.log('Normalized response:', normalizedResponse);
```

## Performance Considerations

- Normalizers are lightweight and fast
- Status mapping uses object lookup for O(1) performance
- Event sorting is only done once per response
- Utility functions are optimized for common use cases

## Future Enhancements

Potential improvements for the normalizer system:

1. **Caching**: Cache normalized responses to reduce processing
2. **Validation**: Add schema validation for raw responses
3. **Metrics**: Track normalization success rates
4. **Webhooks**: Support for real-time tracking updates
5. **Batch Processing**: Normalize multiple tracking numbers at once
