import { NextRequest, NextResponse } from 'next/server';
import { trackingWebhookService } from '@/lib/webhooks/tracking-webhook';
import { TrackingStatus } from '@/lib/tracking/normalizer';

export const runtime = 'nodejs';

/**
 * GET /api/webhooks/[id]
 * Get a specific webhook endpoint
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const endpoint = trackingWebhookService.getEndpoint(id);

    if (!endpoint) {
      return NextResponse.json(
        { success: false, error: 'Webhook endpoint not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: endpoint,
    });
  } catch (error) {
    console.error('Error fetching webhook:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch webhook' }, { status: 500 });
  }
}

/**
 * PUT /api/webhooks/[id]
 * Update a webhook endpoint
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { url, events, secret, is_active, retry_count, max_retries } = body;

    // Check if endpoint exists
    const existingEndpoint = trackingWebhookService.getEndpoint(id);
    if (!existingEndpoint) {
      return NextResponse.json(
        { success: false, error: 'Webhook endpoint not found' },
        { status: 404 },
      );
    }

    // Validate events if provided
    if (events && Array.isArray(events)) {
      const validEvents = Object.values(TrackingStatus);
      const invalidEvents = events.filter((event) => !validEvents.includes(event));
      if (invalidEvents.length > 0) {
        return NextResponse.json(
          { success: false, error: `Invalid events: ${invalidEvents.join(', ')}` },
          { status: 400 },
        );
      }
    }

    // Validate URL format if provided
    if (url) {
      try {
        new URL(url);
      } catch {
        return NextResponse.json({ success: false, error: 'Invalid URL format' }, { status: 400 });
      }
    }

    const updates: any = {};
    if (url !== undefined) updates.url = url;
    if (events !== undefined) updates.events = events;
    if (secret !== undefined) updates.secret = secret;
    if (is_active !== undefined) updates.is_active = is_active;
    if (retry_count !== undefined) updates.retry_count = retry_count;
    if (max_retries !== undefined) updates.max_retries = max_retries;

    await trackingWebhookService.updateEndpoint(id, updates);

    const updatedEndpoint = trackingWebhookService.getEndpoint(id);

    return NextResponse.json({
      success: true,
      data: updatedEndpoint,
      message: 'Webhook endpoint updated successfully',
    });
  } catch (error) {
    console.error('Error updating webhook:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update webhook' },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/webhooks/[id]
 * Delete a webhook endpoint
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Check if endpoint exists
    const existingEndpoint = trackingWebhookService.getEndpoint(id);
    if (!existingEndpoint) {
      return NextResponse.json(
        { success: false, error: 'Webhook endpoint not found' },
        { status: 404 },
      );
    }

    await trackingWebhookService.deleteEndpoint(id);

    return NextResponse.json({
      success: true,
      message: 'Webhook endpoint deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting webhook:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete webhook' },
      { status: 500 },
    );
  }
}
