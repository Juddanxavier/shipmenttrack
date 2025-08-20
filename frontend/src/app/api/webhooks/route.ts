import { NextRequest, NextResponse } from 'next/server';
import { trackingWebhookService, WebhookEndpoint } from '@/lib/webhooks/tracking-webhook';
import { TrackingStatus } from '@/lib/tracking/normalizer';

export const runtime = 'nodejs';

/**
 * GET /api/webhooks
 * List all webhook endpoints
 */
export async function GET(request: NextRequest) {
  try {
    const endpoints = trackingWebhookService.getEndpoints();
    const stats = trackingWebhookService.getDeliveryStats();

    return NextResponse.json({
      success: true,
      data: {
        endpoints,
        stats,
      },
    });
  } catch (error) {
    console.error('Error fetching webhooks:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch webhooks' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/webhooks
 * Create a new webhook endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, events, secret, is_active = true, retry_count = 3, max_retries = 5 } = body;

    // Validate required fields
    if (!url) {
      return NextResponse.json({ success: false, error: 'URL is required' }, { status: 400 });
    }

    if (!events || !Array.isArray(events) || events.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Events array is required and must not be empty' },
        { status: 400 },
      );
    }

    // Validate events are valid tracking statuses
    const validEvents = Object.values(TrackingStatus);
    const invalidEvents = events.filter((event) => !validEvents.includes(event));
    if (invalidEvents.length > 0) {
      return NextResponse.json(
        { success: false, error: `Invalid events: ${invalidEvents.join(', ')}` },
        { status: 400 },
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid URL format' }, { status: 400 });
    }

    const webhookId = await trackingWebhookService.registerEndpoint({
      url,
      events,
      secret,
      is_active,
      retry_count,
      max_retries,
    });

    const endpoint = trackingWebhookService.getEndpoint(webhookId);

    return NextResponse.json({
      success: true,
      data: {
        webhook_id: webhookId,
        endpoint,
      },
      message: 'Webhook endpoint created successfully',
    });
  } catch (error) {
    console.error('Error creating webhook:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create webhook' },
      { status: 500 },
    );
  }
}
