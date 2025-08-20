# Webhooks System Documentation

## 🚀 Overview

The webhook system provides real-time tracking status updates to your applications. When a shipment's status changes, the system automatically sends HTTP POST requests to your configured webhook endpoints.

## ✨ Features

- **Real-time Updates**: Instant notifications when tracking status changes
- **Event Filtering**: Subscribe to specific tracking events only
- **Retry Logic**: Automatic retry with exponential backoff
- **Security**: Webhook signatures for verification
- **Monitoring**: Track delivery success/failure rates
- **Admin UI**: Easy webhook management through admin panel

## 📋 Supported Events

| Event              | Description            | Triggered When                    |
| ------------------ | ---------------------- | --------------------------------- |
| `label_created`    | Shipping label created | Label is generated                |
| `picked_up`        | Package picked up      | Carrier picks up package          |
| `in_transit`       | Package in transit     | Package is moving                 |
| `out_for_delivery` | Out for delivery       | Package is out for final delivery |
| `delivered`        | Package delivered      | Package is successfully delivered |
| `exception`        | Delivery exception     | Any issue or delay occurs         |

## 🛠️ Setup

### 1. Access Webhook Management

Navigate to the admin panel: `/admin/webhooks`

### 2. Create Webhook Endpoint

1. Click "Add Webhook"
2. Configure the following:
   - **URL**: Your webhook endpoint URL
   - **Events**: Select which events to receive
   - **Secret** (Optional): For webhook signature verification
   - **Retry Settings**: Configure retry behavior
   - **Active**: Enable/disable the webhook

### 3. Test Your Webhook

Use the test endpoint to verify your webhook is working:

```bash
curl -X POST https://your-domain.com/api/webhooks/test \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-webhook-url.com/webhook",
    "events": ["delivered"]
  }'
```

## 📡 Webhook Payload Format

### Standard Payload

```json
{
  "tracking_number": "1234567890",
  "carrier": "dhl",
  "status": "delivered",
  "previous_status": "out_for_delivery",
  "last_event": "Package delivered to recipient",
  "last_update": "2024-01-15T10:30:00Z",
  "eta": "2024-01-15T12:00:00Z",
  "events": [
    {
      "status": "delivered",
      "location": "New York, NY",
      "timestamp": "2024-01-15T10:30:00Z",
      "description": "Package delivered to recipient"
    },
    {
      "status": "out_for_delivery",
      "location": "New York, NY",
      "timestamp": "2024-01-15T08:00:00Z",
      "description": "Package out for delivery"
    }
  ],
  "metadata": {
    "webhook_id": "del_1234567890_abc123",
    "user_id": "user_123",
    "order_id": "order_456"
  }
}
```

### Headers

Each webhook request includes these headers:

```
Content-Type: application/json
User-Agent: AppShipment-Webhook/1.0
X-Webhook-ID: del_1234567890_abc123
X-Tracking-Number: 1234567890
X-Webhook-Timestamp: 2024-01-15T10:30:00Z
X-Webhook-Signature: sha256=abc123... (if secret configured)
```

## 🔐 Security

### Webhook Signatures

If you configure a webhook secret, the system will include a signature header:

```
X-Webhook-Signature: sha256=abc123def456...
```

To verify the signature:

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  return `sha256=${expectedSignature}` === signature;
}
```

### Best Practices

1. **Use HTTPS**: Always use HTTPS for webhook endpoints
2. **Verify Signatures**: Always verify webhook signatures
3. **Idempotency**: Handle duplicate webhooks gracefully
4. **Timeout**: Respond within 10 seconds
5. **Status Codes**: Return 2xx status codes for success

## 🔄 Retry Logic

The system automatically retries failed webhook deliveries:

- **Initial Retry**: 1 second delay
- **Exponential Backoff**: 2s, 4s, 8s, 16s
- **Max Retries**: Configurable (default: 5)
- **Final Failure**: Marked as failed after max retries

## 📊 Monitoring

### Delivery Statistics

Monitor webhook delivery performance:

```typescript
// Get delivery stats
const stats = await fetch('/api/webhooks').then((r) => r.json());
console.log(stats.data.stats);
// {
//   total: 150,
//   pending: 5,
//   delivered: 140,
//   failed: 5
// }
```

### Failed Deliveries

Check failed webhook deliveries:

```typescript
// Get failed deliveries
const failed = await fetch('/api/webhooks/failed').then((r) => r.json());
console.log(failed.data.deliveries);
```

## 🧪 Testing

### Test Webhook Endpoint

Create a test webhook endpoint:

```javascript
// Express.js example
app.post('/webhook', (req, res) => {
  console.log('Webhook received:', req.body);

  // Verify signature (if configured)
  const signature = req.headers['x-webhook-signature'];
  if (signature && !verifyWebhookSignature(req.body, signature, 'your-secret')) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // Process the webhook
  const { tracking_number, status, events } = req.body;
  console.log(`Tracking ${tracking_number}: ${status}`);

  // Always return 2xx status
  res.status(200).json({ received: true });
});
```

### Webhook Testing Tools

- **ngrok**: Expose local server for testing
- **webhook.site**: Temporary webhook endpoints
- **Postman**: Test webhook endpoints

## 🔧 API Reference

### Create Webhook

```bash
POST /api/webhooks
Content-Type: application/json

{
  "url": "https://your-domain.com/webhook",
  "events": ["delivered", "exception"],
  "secret": "your-webhook-secret",
  "is_active": true,
  "retry_count": 3,
  "max_retries": 5
}
```

### List Webhooks

```bash
GET /api/webhooks
```

### Update Webhook

```bash
PUT /api/webhooks/{id}
Content-Type: application/json

{
  "url": "https://new-domain.com/webhook",
  "events": ["delivered"]
}
```

### Delete Webhook

```bash
DELETE /api/webhooks/{id}
```

### Get Webhook Stats

```bash
GET /api/webhooks/stats
```

## 🚨 Troubleshooting

### Common Issues

#### Webhook Not Receiving Updates

1. **Check URL**: Verify the webhook URL is accessible
2. **Check Events**: Ensure you've subscribed to the right events
3. **Check Active Status**: Make sure the webhook is active
4. **Check Logs**: Review webhook delivery logs

#### Failed Deliveries

1. **Timeout Issues**: Ensure your endpoint responds within 10 seconds
2. **Status Codes**: Return 2xx status codes for success
3. **Network Issues**: Check your server's network connectivity
4. **SSL Issues**: Ensure HTTPS is properly configured

#### Invalid Signatures

1. **Secret Mismatch**: Verify the webhook secret matches
2. **Signature Algorithm**: Use SHA256 for signature verification
3. **Payload Format**: Ensure you're using the correct payload format

### Debug Mode

Enable debug logging:

```typescript
// In your webhook endpoint
console.log('Headers:', req.headers);
console.log('Body:', req.body);
console.log('Signature:', req.headers['x-webhook-signature']);
```

## 📈 Performance

### Optimization Tips

1. **Async Processing**: Process webhooks asynchronously
2. **Database Indexing**: Index tracking_number and status fields
3. **Caching**: Cache frequently accessed data
4. **Load Balancing**: Use multiple webhook endpoints

### Rate Limits

- **Default**: 100 webhooks per minute per endpoint
- **Burst**: 10 webhooks per second
- **Retry**: Exponential backoff up to 5 retries

## 🔗 Integration Examples

### Shopify Integration

```javascript
// Shopify webhook handler
app.post('/shopify/webhook', async (req, res) => {
  const { tracking_number, status } = req.body;

  // Update order status in Shopify
  await updateShopifyOrder(tracking_number, status);

  res.status(200).json({ success: true });
});
```

### Email Notifications

```javascript
// Email notification webhook
app.post('/email/webhook', async (req, res) => {
  const { tracking_number, status, events } = req.body;

  if (status === 'delivered') {
    await sendDeliveryEmail(tracking_number);
  }

  res.status(200).json({ success: true });
});
```

### Slack Notifications

```javascript
// Slack notification webhook
app.post('/slack/webhook', async (req, res) => {
  const { tracking_number, status, last_event } = req.body;

  await sendSlackMessage({
    text: `📦 Tracking ${tracking_number}: ${status}\n${last_event}`,
  });

  res.status(200).json({ success: true });
});
```

## 📚 Additional Resources

- [Webhook Best Practices](https://webhooks.fyi/)
- [HTTP Status Codes](https://httpstatuses.com/)
- [Webhook Security](https://webhooks.fyi/security)
- [Testing Webhooks](https://webhooks.fyi/testing)

## 🆘 Support

If you need help with webhooks:

1. Check the troubleshooting section above
2. Review webhook delivery logs
3. Test with webhook.site
4. Contact support with webhook ID and error details

---

**Ready to set up webhooks? Start with the admin panel at `/admin/webhooks`!** 🚀
