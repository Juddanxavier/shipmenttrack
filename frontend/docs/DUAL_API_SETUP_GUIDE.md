# Dual-API Tracking System Setup Guide

This guide will help you set up the shipment tracking system using **EasyPost as the primary API** and **RapidAPI as a fallback** for maximum reliability and coverage.

## Why Dual-API Approach?

### Benefits:

1. **High Reliability**: If one service fails, the other continues to work
2. **Better Coverage**: Different APIs may support different carriers or tracking numbers
3. **Cost Optimization**: Use the most cost-effective service for each request
4. **Performance**: Automatic failover reduces downtime
5. **Flexibility**: Easy to add more APIs in the future

### Architecture:

- **Primary**: EasyPost API (comprehensive, reliable, good pricing)
- **Fallback**: RapidAPI tracking services (wide coverage, multiple options)
- **Automatic Failover**: Seamless switching when primary fails

## Prerequisites

1. **EasyPost Account**: Sign up at [EasyPost](https://www.easypost.com/)
2. **RapidAPI Account**: Sign up at [RapidAPI](https://rapidapi.com/)
3. **Appwrite Setup**: Ensure your Appwrite instance is running
4. **Environment Variables**: Configure all required API keys

## Step 1: EasyPost Setup (Primary)

### 1.1 Create EasyPost Account

1. Go to [EasyPost](https://www.easypost.com/) and create an account
2. Verify your email address
3. Complete your profile setup

### 1.2 Get API Key

1. Navigate to your EasyPost dashboard
2. Go to "API Keys" section
3. Copy your **Production API Key** (or Test Key for development)
4. Note: EasyPost uses Basic Auth with the API key as username and empty password

### 1.3 EasyPost Features

- **100+ Carriers Supported**: USPS, FedEx, UPS, DHL, and many more
- **Real-time Tracking**: Live tracking updates
- **Webhook Support**: Automatic notifications
- **Rate Limiting**: 100 requests per second
- **Pricing**: Pay-per-request model

## Step 2: RapidAPI Setup (Fallback)

### 2.1 Create RapidAPI Account

1. Go to [RapidAPI](https://rapidapi.com/) and create an account
2. Verify your email address
3. Complete your profile setup

### 2.2 Subscribe to Tracking API

1. Search for "tracking" or "shipment tracking" in the RapidAPI marketplace
2. Choose a tracking API (we recommend "Tracking API")
3. Click "Subscribe to Test"
4. Choose a plan (start with free tier)
5. Note your API key and host URL

### 2.3 RapidAPI Features

- **Multiple API Options**: Choose from various tracking services
- **Global Coverage**: Support for international carriers
- **Cost-Effective**: Often cheaper than dedicated services
- **Easy Integration**: Simple REST API endpoints

## Step 3: Environment Configuration

Add the following environment variables to your `.env.local` file:

```bash
# EasyPost Configuration (Primary)
NEXT_PUBLIC_EASYPOST_API_KEY=your_easypost_api_key_here

# RapidAPI Configuration (Fallback)
NEXT_PUBLIC_RAPIDAPI_KEY=your_rapidapi_key_here
NEXT_PUBLIC_RAPIDAPI_HOST=trackingapi.p.rapidapi.com

# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_URL=your_appwrite_url
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
NEXT_PUBLIC_APPWRITE_KEY=your_api_key
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_TRACKING_COLLECTION_ID=shipment_tracking
```

## Step 4: Setup Appwrite Collection

Run the tracking collection setup script:

```bash
npm run setup-tracking
```

Or manually run:

```bash
node scripts/setup-tracking-collection.js
```

## Step 5: Test the Integration

### 5.1 Start Development Server

```bash
npm run dev
```

### 5.2 Test with EasyPost (Primary)

1. Navigate to `/tracking/new`
2. Try tracking with EasyPost-supported carriers:
   - **USPS**: `9400100000000000000000`
   - **FedEx**: `111111111111`
   - **UPS**: `1Z999AA10123456784`

### 5.3 Test Fallback to RapidAPI

1. Try tracking numbers that might not work with EasyPost
2. Check console logs to see fallback behavior
3. Verify both services are working correctly

## API Service Flow

### Primary Flow (EasyPost):

```
User Request → EasyPost API → Success → Return Data
```

### Fallback Flow:

```
User Request → EasyPost API → Failure → RapidAPI → Success → Return Data
```

### Error Flow:

```
User Request → EasyPost API → Failure → RapidAPI → Failure → Return Error
```

## Supported Carriers

### EasyPost Primary Carriers:

- **USPS** (usps)
- **FedEx** (fedex)
- **UPS** (ups)
- **DHL** (dhl)
- **Canada Post** (canada_post)
- **Royal Mail** (royal_mail)
- **Australia Post** (australia_post)
- **Purolator** (purolator)
- **OnTrac** (ontrac)
- **LaserShip** (lasership)

### RapidAPI Additional Carriers:

- **Amazon Logistics** (amazon_logistics)
- **Best Buy** (best_buy)
- **Costco** (costco)
- **Target** (target)
- **Walmart** (walmart)
- **Kohl's** (kohl)
- **Macy's** (macys)
- **Nordstrom** (nordstrom)
- **Sephora** (sephora)
- **Ulta** (ulta)
- **Home Depot** (home_depot)
- **Lowe's** (lowes)
- **Wayfair** (wayfair)
- **Overstock** (overstock)
- **Newegg** (newegg)

## Service Status Monitoring

The system provides service status information:

```typescript
import { UnifiedTrackingService } from '@/lib/tracking-service';

// Check service availability
const status = UnifiedTrackingService.getServiceStatus();
console.log(status);
// Output: { easypost: true, rapidapi: true, primary: 'EasyPost' }
```

## Error Handling

### EasyPost Errors:

- **401**: Invalid API key
- **403**: Insufficient permissions
- **404**: Tracking number not found
- **429**: Rate limit exceeded
- **500**: Server error

### RapidAPI Errors:

- **401**: Unauthorized (check API key)
- **403**: Forbidden (check subscription)
- **404**: Tracking number not found
- **429**: Rate limit exceeded
- **500**: Server error

### Unified Error Handling:

The system automatically handles errors and provides fallback:

```typescript
try {
  const result = await UnifiedTrackingService.trackShipment({
    trackingNumber: '9400100000000000000000',
    carrier: 'usps',
  });
  console.log('Source:', result.source); // 'easypost' or 'rapidapi'
} catch (error) {
  console.error('Both services failed:', error.message);
}
```

## Performance Optimization

### Caching Strategy:

1. **Database Caching**: Store tracking results in Appwrite
2. **Smart Refresh**: Only update when necessary
3. **Rate Limiting**: Respect API limits
4. **Batch Processing**: Group requests when possible

### Cost Optimization:

1. **Primary First**: Use EasyPost for most requests
2. **Fallback Only**: Use RapidAPI only when needed
3. **Monitor Usage**: Track API usage and costs
4. **Plan Selection**: Choose appropriate pricing plans

## Monitoring and Logging

### Console Logs:

The system provides detailed logging:

```
🔍 Attempting to track with EasyPost (primary)...
✅ EasyPost tracking successful
```

Or fallback:

```
🔍 Attempting to track with EasyPost (primary)...
❌ EasyPost failed: Tracking number not found
🔍 Attempting to track with RapidAPI (fallback)...
✅ RapidAPI tracking successful
```

### Error Tracking:

- All errors are logged with source information
- Failed requests are tracked for debugging
- Service availability is monitored

## Testing Checklist

### EasyPost Testing:

- [ ] API key is configured correctly
- [ ] Test tracking numbers return data
- [ ] Error handling works for invalid numbers
- [ ] Rate limiting is handled gracefully

### RapidAPI Testing:

- [ ] API key and host are configured
- [ ] Subscription is active
- [ ] Test tracking numbers return data
- [ ] Fallback works when EasyPost fails

### Integration Testing:

- [ ] Primary service works correctly
- [ ] Fallback service activates on failure
- [ ] Error messages are clear and helpful
- [ ] Performance is acceptable

## Troubleshooting

### "EasyPost API key not configured"

- Check `NEXT_PUBLIC_EASYPOST_API_KEY` environment variable
- Restart development server after adding key

### "RapidAPI key not configured"

- Check `NEXT_PUBLIC_RAPIDAPI_KEY` environment variable
- Verify RapidAPI subscription is active

### "Both services failed"

- Check network connectivity
- Verify API keys are valid
- Check service status pages
- Review error logs for details

### "Rate limit exceeded"

- Monitor API usage in dashboards
- Implement caching to reduce calls
- Consider upgrading plans if needed

## Cost Comparison

### EasyPost Pricing:

- **Free Tier**: 100 requests/month
- **Paid Plans**: $0.05 per request
- **Enterprise**: Custom pricing

### RapidAPI Pricing:

- **Free Tier**: 100-1000 requests/month
- **Paid Plans**: $0.01-0.05 per request
- **Enterprise**: Custom pricing

### Cost Optimization Tips:

1. Use EasyPost for common carriers (USPS, FedEx, UPS)
2. Use RapidAPI for specialty carriers
3. Implement caching to reduce API calls
4. Monitor usage and adjust plans accordingly

## Security Considerations

### API Key Security:

- Never expose API keys in client-side code
- Use environment variables for all keys
- Rotate keys regularly
- Monitor usage for suspicious activity

### Data Privacy:

- Only store necessary tracking information
- Implement proper user authentication
- Follow data protection regulations
- Secure database connections

## Support and Resources

### EasyPost Support:

- [EasyPost Documentation](https://www.easypost.com/docs)
- [EasyPost Support](https://www.easypost.com/support)
- [EasyPost Status Page](https://status.easypost.com/)

### RapidAPI Support:

- [RapidAPI Documentation](https://docs.rapidapi.com/)
- [RapidAPI Support](https://rapidapi.com/support)
- [RapidAPI Status Page](https://status.rapidapi.com/)

### Application Support:

- Check the main README for troubleshooting
- Review error logs in your application
- Test with different tracking numbers and carriers
- Verify your environment configuration

## Migration Guide

### From Single API to Dual-API:

1. **Add EasyPost**: Configure EasyPost as primary
2. **Keep RapidAPI**: Maintain RapidAPI as fallback
3. **Update Code**: Use UnifiedTrackingService
4. **Test Thoroughly**: Verify both services work
5. **Monitor Performance**: Track success rates

### From Shippo to Dual-API:

1. **Replace Shippo**: Remove Shippo dependencies
2. **Add EasyPost**: Configure as primary
3. **Add RapidAPI**: Configure as fallback
4. **Update Environment**: Replace API keys
5. **Test Migration**: Verify all functionality works

## Next Steps

After setting up the dual-API system:

1. **Customize Interface**: Add your branding and styling
2. **Add Features**: Implement notifications, webhooks, etc.
3. **Optimize Performance**: Add caching and optimization
4. **Scale Up**: Prepare for higher usage volumes
5. **Monitor and Maintain**: Set up monitoring and maintenance procedures

## Conclusion

The dual-API approach provides maximum reliability and coverage for your shipment tracking system. EasyPost serves as a robust primary service, while RapidAPI provides comprehensive fallback coverage. This setup ensures your users always get tracking information, even if one service is temporarily unavailable.
