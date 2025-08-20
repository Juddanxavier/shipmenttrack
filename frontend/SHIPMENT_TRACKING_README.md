# Shipment Tracking System

A comprehensive shipment tracking system that integrates with **EasyPost as the primary API** and **RapidAPI as a fallback** to provide maximum reliability and coverage for real-time tracking information across multiple carriers.

## Features

- **Multi-Carrier Support**: Track shipments from major carriers including FedEx, UPS, USPS, DHL, and more
- **Real-Time Updates**: Get live tracking information from Shippo API
- **White-Label Interface**: Custom tracking interface with your branding
- **User Management**: Associate tracking records with specific user accounts
- **Comprehensive Tracking Details**: View complete tracking history, addresses, and delivery estimates
- **Search and Filter**: Find tracking records by number, recipient, status, or carrier
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices

## Prerequisites

1. **EasyPost API Key**: Get your API key from [EasyPost](https://www.easypost.com/) (Primary)
2. **RapidAPI Key**: Get your API key from [RapidAPI](https://rapidapi.com/) (Fallback)
3. **Tracking API Subscription**: Subscribe to a tracking API on RapidAPI
4. **Appwrite Setup**: Ensure your Appwrite instance is running and configured
5. **Environment Variables**: Configure the required environment variables

## Environment Variables

Add the following environment variables to your `.env.local` file:

```bash
# EasyPost Configuration (Primary)
NEXT_PUBLIC_EASYPOST_API_KEY=your_easypost_api_key_here

# RapidAPI Configuration (Fallback)
NEXT_PUBLIC_RAPIDAPI_KEY=your_rapidapi_key_here
NEXT_PUBLIC_RAPIDAPI_HOST=trackingapi.p.rapidapi.com

# Appwrite Configuration (if not already set)
NEXT_PUBLIC_APPWRITE_URL=your_appwrite_url
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
NEXT_PUBLIC_APPWRITE_KEY=your_api_key
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_TRACKING_COLLECTION_ID=shipment_tracking
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Appwrite Collection

Run the tracking collection setup script:

```bash
npm run setup-tracking
```

Or manually run:

```bash
node scripts/setup-tracking-collection.js
```

### 3. Start the Development Server

```bash
npm run dev
```

## API Endpoints

### Tracking API

- `GET /api/tracking` - List all tracking records for the authenticated user
- `POST /api/tracking` - Create a new tracking record
- `GET /api/tracking/[id]` - Get specific tracking record details
- `PUT /api/tracking/[id]` - Refresh tracking information from Shippo
- `DELETE /api/tracking/[id]` - Delete a tracking record

## Supported Carriers

The system supports tracking for the following carriers:

- **FedEx** (fedex, fedex_ground, fedex_smartpost)
- **UPS** (ups, ups_ground, ups_mail_innovations)
- **USPS** (usps, usps_priority, usps_first_class, usps_media_mail, usps_parcel_select)
- **DHL** (dhl, dhl_global_mail)
- **Canada Post** (canada_post)
- **Royal Mail** (royal_mail)
- **Australia Post** (australia_post)
- **Purolator** (purolator)
- **OnTrac** (ontrac, ontrac_ground)
- **LaserShip** (lasership, lasership_ground)
- **And many more...**

## Usage

### Adding a New Tracking Number

1. Navigate to `/tracking/new`
2. Enter the tracking number
3. Select the carrier from the dropdown
4. Click "Track Shipment"
5. The system will fetch tracking information from Shippo and store it in your account

### Viewing Tracking Records

1. Navigate to `/tracking` to see all your tracking records
2. Use the search and filter options to find specific shipments
3. Click on any tracking record to view detailed information

### Tracking Details Page

The tracking details page (`/tracking/[id]`) provides:

- **Current Status**: Real-time shipment status with visual indicators
- **Address Information**: Complete sender and recipient addresses
- **Tracking History**: Chronological list of all tracking events
- **Delivery Estimates**: Expected delivery dates when available
- **Service Level**: Shipping service information
- **Actions**: Refresh tracking data or delete the record

## Components

### Core Components

- `TrackingForm` - Form for adding new tracking numbers
- `TrackingList` - List view of all tracking records with search/filter
- `TrackingDetails` - Detailed view of a single tracking record

### Utility Functions

- `UnifiedTrackingService` - Handles all tracking interactions with automatic failover
- `EasyPostAPIService` - Primary tracking service (EasyPost)
- `RapidAPITrackingService` - Fallback tracking service (RapidAPI)
- `processTrackingResponse` - Processes tracking responses from either service
- `formatTimestamp` - Formats timestamps for display
- `getStatusColor` - Returns appropriate colors for tracking statuses
- `getStatusIcon` - Returns appropriate icons for tracking statuses

## Data Structure

### ShipmentTracking Interface

```typescript
interface ShipmentTracking {
  $id?: string;
  trackingNumber: string;
  carrier: string;
  userId: string;
  status: string;
  eta?: string;
  serviceLevel: string;
  addressFrom: {
    name: string;
    company: string;
    street1: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  addressTo: {
    name: string;
    company: string;
    street1: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  trackingHistory: TrackingActivity[];
  lastUpdated: string;
  createdAt: string;
  updatedAt: string;
}
```

## Security Features

- **User Authentication**: All tracking records are associated with authenticated users
- **Data Isolation**: Users can only access their own tracking records
- **Input Validation**: All inputs are validated before processing
- **Error Handling**: Comprehensive error handling for API failures

## Performance Optimizations

- **Database Indexes**: Optimized indexes for fast queries
- **Caching**: Tracking data is cached in Appwrite to reduce API calls
- **Lazy Loading**: Components load data only when needed
- **Pagination**: Large datasets are paginated for better performance

## Error Handling

The system handles various error scenarios:

- **Invalid Tracking Numbers**: Proper validation and user feedback
- **API Failures**: Graceful handling of Shippo API errors
- **Network Issues**: Retry mechanisms and fallback options
- **Authentication Errors**: Clear error messages for unauthorized access

## Customization

### Styling

The tracking interface uses Tailwind CSS and can be customized by:

1. Modifying the component styles in the tracking components
2. Updating the color schemes in the utility functions
3. Customizing the layout and spacing

### Branding

To add your branding:

1. Update the page titles and descriptions
2. Modify the component headers and labels
3. Add your logo to the tracking pages
4. Customize the color scheme to match your brand

### Additional Carriers

To add support for new carriers:

1. Add the carrier code to the `SUPPORTED_CARRIERS` array
2. Add the display name to `CARRIER_DISPLAY_NAMES`
3. Test the tracking functionality with the new carrier

## Troubleshooting

### Common Issues

1. **"EasyPost API key not configured"**
   - Ensure `NEXT_PUBLIC_EASYPOST_API_KEY` is set in your environment variables

2. **"RapidAPI key not configured"**
   - Ensure `NEXT_PUBLIC_RAPIDAPI_KEY` is set in your environment variables

3. **"Both services failed"**
   - Check that at least one API service is properly configured
   - Verify API keys are valid and subscriptions are active

4. **"Tracking record not found"**
   - Verify the tracking number and carrier are correct
   - Check if the tracking number is active and trackable

5. **"Unauthorized" errors**
   - Ensure the user is properly authenticated
   - Check Appwrite permissions and API keys

6. **"Failed to create tracking record"**
   - Verify the Appwrite collection exists and has proper permissions
   - Check the database connection and API keys

7. **"RapidAPI subscription required"**
   - Ensure you have an active subscription to the tracking API on RapidAPI
   - Check your RapidAPI usage limits and billing

### Debug Mode

Enable debug logging by setting:

```bash
NODE_ENV=development
```

This will provide detailed console logs for troubleshooting API calls and data processing.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

1. Check the troubleshooting section above
2. Review the [Dual-API Setup Guide](./DUAL_API_SETUP_GUIDE.md)
3. Check the EasyPost and RapidAPI documentation
4. Check the Appwrite documentation
5. Open an issue in the repository

## Changelog

### Version 1.0.0

- Initial release
- Multi-carrier tracking support
- Real-time tracking updates
- User authentication and data isolation
- Comprehensive tracking interface
- Search and filter functionality
