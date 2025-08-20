import { NextRequest, NextResponse } from 'next/server';
import { serverDatabases } from '@/config/appwrite.server';
import { UnifiedTrackingService, processTrackingResponse } from '@/lib/tracking-service';

export const runtime = 'nodejs';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
const TRACKING_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_TRACKING_COLLECTION_ID ?? 'shipment_tracking';

// Helper function to get user from cookie
async function getUserFromCookie(cookie: string) {
  const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
  const PROJECT_ID = process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

  const accRes = await fetch(ENDPOINT + '/account', {
    headers: { 'X-Appwrite-Project': PROJECT_ID ?? '', cookie },
    cache: 'no-store',
  });

  if (!accRes.ok) {
    throw new Error('Unauthorized');
  }

  return await accRes.json();
}

// GET - Get specific tracking record
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from cookie
    let user: any;
    try {
      user = await getUserFromCookie(cookie);
    } catch (error) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const trackingId = params.id;

    // Get tracking record
    const trackingRecord = await serverDatabases.getDocument(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      trackingId,
    );

    // Check if user owns this tracking record
    if (trackingRecord.userId !== user.$id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ trackingRecord });
  } catch (error) {
    console.error('❌ Error fetching tracking record:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch tracking record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// PUT - Update tracking record (refresh from Shippo API)
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from cookie
    let user: any;
    try {
      user = await getUserFromCookie(cookie);
    } catch (error) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const trackingId = params.id;

    // Get existing tracking record
    const existingRecord = await serverDatabases.getDocument(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      trackingId,
    );

    // Check if user owns this tracking record
    if (existingRecord.userId !== user.$id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Refresh tracking information from unified tracking service
    let trackingResponse;
    try {
      trackingResponse = await UnifiedTrackingService.getTrackingInfo(
        existingRecord.trackingNumber,
        existingRecord.carrier,
      );
    } catch (error) {
      console.error('❌ Tracking service error:', error);
      return NextResponse.json(
        {
          error: 'Failed to refresh tracking information',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 400 },
      );
    }

    // Process the updated tracking response
    const processedData = UnifiedTrackingService.processTrackingResponse(trackingResponse);
    const now = new Date().toISOString();

    // Update tracking record in Appwrite
    const updatedData = {
      status: processedData.status,
      eta: processedData.eta || undefined,
      serviceLevel: processedData.serviceLevel,
      addressFrom: processedData.addressFrom,
      addressTo: processedData.addressTo,
      trackingHistory: processedData.trackingHistory,
      lastUpdated: processedData.lastUpdated,
      updatedAt: now,
    };

    const updatedTrackingRecord = await serverDatabases.updateDocument(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      trackingId,
      updatedData,
    );

    return NextResponse.json({
      trackingRecord: updatedTrackingRecord,
      trackingData: trackingResponse,
      source: trackingResponse.source,
    });
  } catch (error) {
    console.error('❌ Error updating tracking record:', error);
    return NextResponse.json(
      {
        error: 'Failed to update tracking record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// DELETE - Delete tracking record
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from cookie
    let user: any;
    try {
      user = await getUserFromCookie(cookie);
    } catch (error) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const trackingId = params.id;

    // Get tracking record to check ownership
    const trackingRecord = await serverDatabases.getDocument(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      trackingId,
    );

    // Check if user owns this tracking record
    if (trackingRecord.userId !== user.$id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete tracking record
    await serverDatabases.deleteDocument(DATABASE_ID, TRACKING_COLLECTION_ID, trackingId);

    return NextResponse.json({ message: 'Tracking record deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting tracking record:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete tracking record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
