# Direct Carrier APIs Guide

## 🚀 Overview

This guide explains how to use **direct carrier APIs** instead of unified services like EasyPost and RapidAPI. Direct carrier APIs provide:

- **Lower Costs**: No per-request fees from third-party services
- **Direct Access**: Real-time data directly from carriers
- **Better Reliability**: No dependency on third-party services
- **More Features**: Access to carrier-specific features and data

## 📊 **Comparison: Direct APIs vs Unified Services**

| Aspect          | Direct Carrier APIs   | Unified Services (EasyPost/RapidAPI) |
| --------------- | --------------------- | ------------------------------------ |
| **Cost**        | Free or low cost      | $0.01-0.05 per request               |
| **Setup**       | More complex          | Simple (2 API keys)                  |
| **Reliability** | Direct from carrier   | Depends on third-party               |
| **Features**    | Full carrier features | Limited to unified format            |
| **Maintenance** | More code to maintain | Less code to maintain                |
| **Coverage**    | Carrier-specific      | 100+ carriers                        |

## 🔧 **Implementation Strategy**

### **Priority Order**

1. **Direct Carrier API** (if available and configured)
2. **EasyPost** (unified service)
3. **RapidAPI** (fallback service)
4. **Mock Data** (development/testing)

### **Automatic Failover**

The system automatically tries each option in order and falls back to the next if one fails.

## 📋 **Supported Direct Carrier APIs**

### **1. DHL Direct API**

- **API Documentation**: https://developer.dhl.com/
- **Tracking API**: https://developer.dhl.com/api-reference/tracking
- **Environment Variables**:
  ```bash
  NEXT_PUBLIC_DHL_API_KEY=your_dhl_api_key_here
  NEXT_PUBLIC_DHL_API_URL=https://api-test.dhl.com/parcel/de/v1
  ```

### **2. FedEx Direct API**

- **API Documentation**: https://developer.fedex.com/
- **Tracking API**: https://developer.fedex.com/api/en-us/home/tracking.html
- **Environment Variables**:
  ```bash
  NEXT_PUBLIC_FEDEX_API_KEY=your_fedex_api_key_here
  NEXT_PUBLIC_FEDEX_CLIENT_SECRET=your_fedex_client_secret_here
  NEXT_PUBLIC_FEDEX_ACCOUNT_NUMBER=your_fedex_account_number_here
  NEXT_PUBLIC_FEDEX_API_URL=https://apis-sandbox.fedex.com
  ```

### **3. Aramex Direct API**

- **API Documentation**: https://www.aramex.com/ae/en/developers
- **Tracking API**: https://www.aramex.com/ae/en/developers/tracking-api
- **Environment Variables**:
  ```bash
  NEXT_PUBLIC_ARAMEX_API_KEY=your_aramex_api_key_here
  NEXT_PUBLIC_ARAMEX_USERNAME=your_aramex_username_here
  NEXT_PUBLIC_ARAMEX_PASSWORD=your_aramex_password_here
  NEXT_PUBLIC_ARAMEX_ACCOUNT_NUMBER=your_aramex_account_number_here
  NEXT_PUBLIC_ARAMEX_ACCOUNT_PIN=your_aramex_account_pin_here
  NEXT_PUBLIC_ARAMEX_ACCOUNT_ENTITY=BOM
  NEXT_PUBLIC_ARAMEX_ACCOUNT_COUNTRY_CODE=IN
  NEXT_PUBLIC_ARAMEX_API_URL=https://ws.aramex.net/ShippingAPI.V2/Tracking/Service_1_0.svc/json
  ```

### **4. UPS Direct API** (Optional)

- **API Documentation**: https://developer.ups.com/
- **Environment Variables**:
  ```bash
  NEXT_PUBLIC_UPS_API_KEY=your_ups_api_key_here
  NEXT_PUBLIC_UPS_USERNAME=your_ups_username_here
  NEXT_PUBLIC_UPS_PASSWORD=your_ups_password_here
  NEXT_PUBLIC_UPS_ACCOUNT_NUMBER=your_ups_account_number_here
  NEXT_PUBLIC_UPS_API_URL=https://wwwcie.ups.com/api
  ```

### **5. USPS Direct API** (Optional)

- **API Documentation**: https://www.usps.com/business/web-tools-apis/
- **Environment Variables**:
  ```bash
  NEXT_PUBLIC_USPS_API_KEY=your_usps_api_key_here
  NEXT_PUBLIC_USPS_API_URL=https://secure.shippingapis.com/ShippingAPI.dll
  ```

## 🛠️ **Setup Instructions**

### **Step 1: Choose Your Approach**

#### **Option A: Hybrid Approach (Recommended)**

- Use direct APIs for major carriers (DHL, FedEx, Aramex)
- Use EasyPost/RapidAPI for other carriers
- Best balance of cost and simplicity

#### **Option B: Full Direct APIs**

- Implement direct APIs for all carriers
- Maximum cost savings
- More complex setup and maintenance

#### **Option C: Unified Services Only**

- Use only EasyPost and RapidAPI
- Simplest setup
- Higher costs

### **Step 2: Get API Keys**

#### **DHL API Setup**

1. Go to [DHL Developer Portal](https://developer.dhl.com/)
2. Create an account
3. Create a new application
4. Get your API key
5. Add to environment variables

#### **FedEx API Setup**

1. Go to [FedEx Developer Portal](https://developer.fedex.com/)
2. Create an account
3. Create a new application
4. Get your API key, client secret, and account number
5. Add to environment variables

#### **Aramex API Setup**

1. Go to [Aramex Developer Portal](https://www.aramex.com/ae/en/developers)
2. Create an account
3. Get your API credentials
4. Add to environment variables

### **Step 3: Configure Environment Variables**

Add the appropriate environment variables to your `.env.local` file:

```bash
# Choose which approach you want to use
# Set only the APIs you want to use

# DHL Direct API
NEXT_PUBLIC_DHL_API_KEY=your_dhl_api_key_here

# FedEx Direct API
NEXT_PUBLIC_FEDEX_API_KEY=your_fedex_api_key_here
NEXT_PUBLIC_FEDEX_CLIENT_SECRET=your_fedex_client_secret_here
NEXT_PUBLIC_FEDEX_ACCOUNT_NUMBER=your_fedex_account_number_here

# Aramex Direct API
NEXT_PUBLIC_ARAMEX_API_KEY=your_aramex_api_key_here
NEXT_PUBLIC_ARAMEX_USERNAME=your_aramex_username_here
NEXT_PUBLIC_ARAMEX_PASSWORD=your_aramex_password_here
NEXT_PUBLIC_ARAMEX_ACCOUNT_NUMBER=your_aramex_account_number_here

# Keep unified services as fallback
NEXT_PUBLIC_EASYPOST_API_KEY=your_easypost_api_key_here
NEXT_PUBLIC_RAPIDAPI_KEY=your_rapidapi_key_here
```

### **Step 4: Test the Integration**

```typescript
import { trackingService } from '@/lib/tracking-service';

// Test direct carrier API
const result = await trackingService.trackShipment({
  trackingNumber: '1234567890',
  carrier: 'dhl', // or 'fedex', 'aramex'
});

console.log('Tracking source:', result.source); // Should be 'direct'
```

## 💰 **Cost Analysis**

### **Direct Carrier APIs**

- **DHL**: Free tier available, then pay-per-use
- **FedEx**: Free tier available, then pay-per-use
- **Aramex**: Free tier available, then pay-per-use
- **UPS**: Free tier available, then pay-per-use
- **USPS**: Free for basic tracking

### **Unified Services**

- **EasyPost**: $0.05 per request
- **RapidAPI**: $0.01-0.05 per request

### **Cost Savings Example**

If you track 10,000 shipments per month:

- **Unified Services**: $100-500/month
- **Direct APIs**: $0-50/month
- **Savings**: $50-450/month

## 🔍 **Monitoring and Debugging**

### **Check Service Status**

```typescript
import { getServiceStatus } from '@/lib/tracking-service';

const status = getServiceStatus();
console.log('Direct carriers available:', status.directCarriers);
console.log('EasyPost available:', status.easypost);
console.log('RapidAPI available:', status.rapidapi);
```

### **Debug Tracking Flow**

```typescript
// The system automatically logs which service is being used
// Check your console for messages like:
// "Using direct DHL API for tracking"
// "EasyPost tracking failed, trying RapidAPI"
// "All tracking services failed, using mock data"
```

## 🚨 **Troubleshooting**

### **Common Issues**

#### **"Direct API not implemented for carrier"**

- The carrier doesn't have a direct API implementation yet
- Falls back to EasyPost/RapidAPI automatically

#### **"API key not configured"**

- Check your environment variables
- Restart your development server

#### **"OAuth error" (FedEx)**

- Verify your client ID and client secret
- Check your account number

#### **"Authentication failed" (Aramex)**

- Verify your username and password
- Check your account credentials

### **Testing Direct APIs**

#### **DHL Test**

```typescript
// Use a real DHL tracking number
const result = await trackingService.trackShipment({
  trackingNumber: '1234567890',
  carrier: 'dhl',
});
```

#### **FedEx Test**

```typescript
// Use a real FedEx tracking number
const result = await trackingService.trackShipment({
  trackingNumber: '111111111111',
  carrier: 'fedex',
});
```

## 🔄 **Migration Strategy**

### **Phase 1: Start with Major Carriers**

1. Implement DHL, FedEx, Aramex direct APIs
2. Keep EasyPost/RapidAPI for other carriers
3. Test thoroughly

### **Phase 2: Add More Carriers**

1. Implement UPS, USPS direct APIs
2. Monitor performance and costs
3. Optimize based on usage patterns

### **Phase 3: Full Migration**

1. Implement remaining carrier APIs
2. Remove EasyPost/RapidAPI dependencies
3. Monitor for any issues

## 📈 **Performance Optimization**

### **Caching Strategy**

- Cache tracking results for 15-30 minutes
- Reduce API calls to carriers
- Improve response times

### **Rate Limiting**

- Respect carrier API rate limits
- Implement exponential backoff
- Queue requests if needed

### **Error Handling**

- Graceful fallback to unified services
- Retry logic for temporary failures
- Comprehensive error logging

## 🎯 **Best Practices**

1. **Start Small**: Begin with 1-2 direct carrier APIs
2. **Monitor Costs**: Track API usage and costs
3. **Test Thoroughly**: Test with real tracking numbers
4. **Keep Fallbacks**: Always have EasyPost/RapidAPI as backup
5. **Document Everything**: Keep track of API changes and updates

## 🎉 **Benefits Summary**

✅ **Lower Costs**: Save 50-90% on tracking API costs
✅ **Better Reliability**: Direct access to carrier data
✅ **More Features**: Access to carrier-specific features
✅ **Real-time Data**: Faster updates from carriers
✅ **No Third-party Dependency**: Reduced points of failure

## 📚 **Additional Resources**

- [DHL API Documentation](https://developer.dhl.com/)
- [FedEx API Documentation](https://developer.fedex.com/)
- [Aramex API Documentation](https://www.aramex.com/ae/en/developers)
- [UPS API Documentation](https://developer.ups.com/)
- [USPS API Documentation](https://www.usps.com/business/web-tools-apis/)

---

**Ready to implement direct carrier APIs? Start with one carrier and gradually expand your implementation!** 🚀
