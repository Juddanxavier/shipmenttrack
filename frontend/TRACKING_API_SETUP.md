# Tracking API Setup Guide

## 🚀 Quick Setup

You only need **2 API keys** to support all carriers (DHL, FedEx, UPS, USPS, Aramex, DPD, etc.)!

## 📋 Required Environment Variables

Add these to your `.env.local` file:

```bash
# EasyPost Configuration (Primary) - Handles DHL, FedEx, UPS, USPS, Aramex, DPD, etc.
NEXT_PUBLIC_EASYPOST_API_KEY=your_easypost_api_key_here

# RapidAPI Configuration (Fallback) - Additional carriers and backup service
NEXT_PUBLIC_RAPIDAPI_KEY=your_rapidapi_key_here
NEXT_PUBLIC_RAPIDAPI_HOST=trackingapi.p.rapidapi.com
```

## 🔑 Getting API Keys

### 1. EasyPost API Key (Primary)

1. Go to [EasyPost](https://www.easypost.com/)
2. Create an account
3. Navigate to "API Keys" in your dashboard
4. Copy your **Production API Key** (or Test Key for development)

### 2. RapidAPI Key (Fallback)

1. Go to [RapidAPI](https://rapidapi.com/)
2. Create an account
3. Search for "tracking" or "shipment tracking"
4. Subscribe to a tracking API (e.g., "Tracking API")
5. Copy your API key from the subscription

## 🎯 How It Works

### **No Carrier-Specific Keys Needed!**

- **EasyPost**: One API key handles 100+ carriers including DHL, FedEx, UPS, USPS, Aramex, DPD
- **RapidAPI**: One API key handles multiple tracking APIs as fallback
- **Automatic Failover**: If EasyPost fails, RapidAPI takes over automatically

## 🧪 Testing

### Test Tracking Numbers

```bash
# USPS Test Numbers
9400100000000000000000  # Priority Mail
9205500000000000000000  # First Class Mail

# FedEx Test Numbers
111111111111  # Ground
222222222222  # Express

# UPS Test Numbers
1Z999AA10123456784  # Ground
1Z999AA10123456775  # Next Day Air
```

### Test Carriers

All these carriers work with the same 2 API keys:

- ✅ DHL
- ✅ FedEx
- ✅ UPS
- ✅ USPS
- ✅ Aramex
- ✅ DPD
- ✅ And 100+ more!

## 💰 Cost

### EasyPost Pricing

- **Free Tier**: 100 requests/month
- **Paid Plans**: $0.05 per request
- **Enterprise**: Custom pricing

### RapidAPI Pricing

- **Free Tier**: 100-1000 requests/month
- **Paid Plans**: $0.01-0.05 per request
- **Enterprise**: Custom pricing

## 🔧 Troubleshooting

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

## 📚 Additional Resources

- [EasyPost Documentation](https://www.easypost.com/docs)
- [RapidAPI Documentation](https://docs.rapidapi.com/)
- [Tracking Normalizer System](../src/lib/tracking/README.md)

## 🎉 That's It!

With just 2 API keys, you can track shipments from any major carrier worldwide. The normalizer system automatically handles the different response formats and provides a unified tracking experience.
