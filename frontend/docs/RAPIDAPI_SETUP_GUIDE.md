# RapidAPI Tracking Integration Setup Guide

This guide will help you set up the shipment tracking system using RapidAPI instead of Shippo.

## Why RapidAPI?

RapidAPI offers several advantages for shipment tracking:

1. **Multiple API Options**: Choose from various tracking APIs based on your needs
2. **Cost-Effective**: Often more affordable than dedicated tracking services
3. **Easy Integration**: Simple REST API endpoints with comprehensive documentation
4. **Global Coverage**: Support for international carriers and tracking numbers
5. **Real-time Updates**: Live tracking information with minimal latency

## Available Tracking APIs on RapidAPI

Here are some popular tracking APIs available on RapidAPI:

### 1. Tracking API

- **Host**: `trackingapi.p.rapidapi.com`
- **Features**: Multi-carrier support, real-time tracking, delivery estimates
- **Supported Carriers**: FedEx, UPS, USPS, DHL, and many more
- **Pricing**: Free tier available, paid plans for higher usage

### 2. Shipment Tracking API

- **Host**: `shipment-tracking.p.rapidapi.com`
- **Features**: Global tracking, multiple languages, detailed history
- **Supported Carriers**: 200+ carriers worldwide
- **Pricing**: Pay-per-request model

### 3. Package Tracking API

- **Host**: `package-tracking.p.rapidapi.com`
- **Features**: Simple tracking, webhook support, mobile-friendly
- **Supported Carriers**: Major US and international carriers
- **Pricing**: Free tier with limits

## Setup Instructions

### Step 1: Create RapidAPI Account

1. Go to [RapidAPI](https://rapidapi.com/) and create an account
2. Verify your email address
3. Complete your profile setup

### Step 2: Subscribe to a Tracking API

1. Search for "tracking" or "shipment tracking" in the RapidAPI marketplace
2. Choose an API that fits your needs (we recommend "Tracking API")
3. Click "Subscribe to Test"
4. Choose a plan (start with the free tier for testing)
5. Note your API key and host URL

### Step 3: Configure Environment Variables

Add the following to your `.env.local` file:

```bash
# RapidAPI Configuration
NEXT_PUBLIC_RAPIDAPI_KEY=your_rapidapi_key_here
NEXT_PUBLIC_RAPIDAPI_HOST=trackingapi.p.rapidapi.com

# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_URL=your_appwrite_url
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
NEXT_PUBLIC_APPWRITE_KEY=your_api_key
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_TRACKING_COLLECTION_ID=shipment_tracking
```

### Step 4: Test the Integration

1. Start your development server:

   ```bash
   npm run dev
   ```

2. Navigate to `/tracking/new` in your application

3. Try tracking a test package:
   - **Tracking Number**: `9400100000000000000000` (USPS test number)
   - **Carrier**: `usps`

4. Verify that tracking information is displayed correctly

## API Endpoints

The system uses the following RapidAPI endpoints:

### Track Shipment

```http
POST https://trackingapi.p.rapidapi.com/track
Content-Type: application/json
X-RapidAPI-Key: your_api_key
X-RapidAPI-Host: trackingapi.p.rapidapi.com

{
  "tracking_number": "9400100000000000000000",
  "carrier": "usps"
}
```

### Get Tracking Info

```http
GET https://trackingapi.p.rapidapi.com/track/usps/9400100000000000000000
X-RapidAPI-Key: your_api_key
X-RapidAPI-Host: trackingapi.p.rapidapi.com
```

### Get Available Carriers

```http
GET https://trackingapi.p.rapidapi.com/carriers/9400100000000000000000
X-RapidAPI-Key: your_api_key
X-RapidAPI-Host: trackingapi.p.rapidapi.com
```

## Supported Carriers

The system supports tracking for the following carriers:

### US Carriers

- **FedEx** (`fedex`)
- **UPS** (`ups`)
- **USPS** (`usps`)
- **DHL** (`dhl`)
- **OnTrac** (`ontrac`)
- **LaserShip** (`lasership`)

### International Carriers

- **Canada Post** (`canada_post`)
- **Royal Mail** (`royal_mail`)
- **Australia Post** (`australia_post`)
- **Purolator** (`purolator`)
- **And many more...**

## Response Format

The RapidAPI tracking service returns data in the following format:

```json
{
  "tracking_number": "9400100000000000000000",
  "carrier": "usps",
  "status": "in_transit",
  "status_details": "Package is in transit",
  "eta": "2024-01-15T10:00:00Z",
  "service_level": "Priority Mail",
  "tracking_history": [
    {
      "status": "picked_up",
      "status_details": "Package picked up by carrier",
      "location": {
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "US"
      },
      "timestamp": "2024-01-10T14:30:00Z"
    }
  ],
  "address_from": {
    "name": "John Doe",
    "company": "ABC Company",
    "street1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "US"
  },
  "address_to": {
    "name": "Jane Smith",
    "company": "XYZ Corp",
    "street1": "456 Oak Ave",
    "city": "Los Angeles",
    "state": "CA",
    "zip": "90210",
    "country": "US"
  },
  "last_updated": "2024-01-10T14:30:00Z"
}
```

## Error Handling

The system handles various RapidAPI errors:

### Common Error Codes

- **401**: Unauthorized (check your API key)
- **403**: Forbidden (check your subscription)
- **404**: Tracking number not found
- **429**: Rate limit exceeded
- **500**: Server error

### Error Response Format

```json
{
  "error": "Failed to track shipment",
  "details": "Tracking number not found",
  "statusCode": 404
}
```

## Rate Limiting

Most RapidAPI tracking services have rate limits:

- **Free Tier**: Usually 100-1000 requests per month
- **Paid Tiers**: Higher limits based on your plan
- **Rate Limiting**: Requests per minute/hour/day

Monitor your usage in the RapidAPI dashboard to avoid hitting limits.

## Testing

### Test Tracking Numbers

Use these test tracking numbers to verify your integration:

#### USPS Test Numbers

- `9400100000000000000000` - Priority Mail
- `9205500000000000000000` - First Class Mail
- `9303300000000000000000` - Media Mail

#### FedEx Test Numbers

- `111111111111` - Ground
- `222222222222` - Express

#### UPS Test Numbers

- `1Z999AA10123456784` - Ground
- `1Z999AA10123456775` - Next Day Air

### Testing Checklist

- [ ] API key is configured correctly
- [ ] Environment variables are set
- [ ] Test tracking numbers return data
- [ ] Error handling works for invalid numbers
- [ ] Rate limiting is handled gracefully
- [ ] Tracking history is displayed correctly
- [ ] Address information is parsed properly

## Troubleshooting

### "RapidAPI key not configured"

- Check that `NEXT_PUBLIC_RAPIDAPI_KEY` is set in your environment
- Restart your development server after adding the key

### "Unauthorized" errors

- Verify your API key is correct
- Check that you have an active subscription to the tracking API
- Ensure your RapidAPI account is verified

### "Rate limit exceeded"

- Check your current usage in the RapidAPI dashboard
- Consider upgrading your plan if you're hitting limits frequently
- Implement caching to reduce API calls

### "Tracking number not found"

- Verify the tracking number format is correct
- Check that the carrier is supported
- Try the tracking number on the carrier's website first

### "Invalid carrier"

- Ensure the carrier code matches the API's expected format
- Check the supported carriers list for the specific API
- Some APIs may use different carrier codes

## Cost Optimization

### Reduce API Calls

1. **Cache Results**: Store tracking data locally to avoid repeated calls
2. **Batch Requests**: Group multiple tracking requests when possible
3. **Smart Refresh**: Only refresh tracking data when necessary
4. **User Limits**: Implement per-user rate limiting

### Choose the Right Plan

1. **Start Small**: Begin with the free tier for testing
2. **Monitor Usage**: Track your API usage patterns
3. **Scale Up**: Upgrade your plan based on actual usage
4. **Compare APIs**: Different tracking APIs may have different pricing

## Security Considerations

### API Key Security

- Never expose your API key in client-side code
- Use environment variables for all API keys
- Rotate API keys regularly
- Monitor API usage for suspicious activity

### Data Privacy

- Only store necessary tracking information
- Implement proper user authentication
- Follow data protection regulations
- Secure your database connections

## Support

### RapidAPI Support

- [RapidAPI Documentation](https://docs.rapidapi.com/)
- [RapidAPI Support Center](https://rapidapi.com/support)
- [API Status Page](https://status.rapidapi.com/)

### Application Support

- Check the main README for troubleshooting
- Review the error logs in your application
- Test with different tracking numbers and carriers
- Verify your environment configuration

## Migration from Shippo

If you're migrating from Shippo to RapidAPI:

1. **Update Environment Variables**: Replace Shippo keys with RapidAPI keys
2. **Test Functionality**: Verify all tracking features work correctly
3. **Update Documentation**: Update any internal documentation
4. **Monitor Performance**: Compare response times and reliability
5. **Update Error Handling**: Adjust error messages and handling logic

## Next Steps

After setting up RapidAPI tracking:

1. **Customize the Interface**: Add your branding and styling
2. **Add More Features**: Implement notifications, webhooks, etc.
3. **Optimize Performance**: Add caching and optimization
4. **Scale Up**: Prepare for higher usage volumes
5. **Monitor and Maintain**: Set up monitoring and maintenance procedures
