import { NextRequest, NextResponse } from 'next/server';
import { ID, Query } from 'node-appwrite';
import { serverDatabases } from '@/config/appwrite.server';
import { UnifiedTrackingService, processTrackingResponse } from '@/lib/tracking-service';
import { ShipmentTracking, TrackingFormData } from '@/lib/shipping';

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

// GET - List tracking records for user
export async function GET(req: NextRequest) {
  try {
    console.log('🔍 GET /api/tracking - Starting request');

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

    const { searchParams } = new URL(req.url);
    const queriesParam = searchParams.get('queries');

    let queries: any[] = [];

    if (queriesParam) {
      try {
        const parsedQueries = JSON.parse(queriesParam);
        queries = parsedQueries;
      } catch (error) {
        console.error('❌ Error parsing queries:', error);
        queries = [];
      }
    }

    // Add userId filter to ensure users only see their own tracking records
    queries.push(Query.equal('userId', user.$id));

    const trackingRecords = await serverDatabases.listDocuments(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      queries,
    );

    return NextResponse.json({
      trackingRecords: trackingRecords.documents,
      total: trackingRecords.total,
    });
  } catch (error) {
    console.error('❌ Error fetching tracking records:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch tracking records',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// POST - Create new tracking record
export async function POST(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user: any;
    try {
      user = await getUserFromCookie(cookie);
    } catch (error) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { trackingNumber, carrier }: TrackingFormData = body;

    // Validation
    if (!trackingNumber || !carrier) {
      return NextResponse.json(
        { error: 'Tracking number and carrier are required' },
        { status: 400 },
      );
    }

    // Check if tracking record already exists for this user
    const existingRecords = await serverDatabases.listDocuments(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      [
        Query.equal('userId', user.$id),
        Query.equal('trackingNumber', trackingNumber),
        Query.equal('carrier', carrier),
      ],
    );

    if (existingRecords.documents.length > 0) {
      return NextResponse.json(
        { error: 'Tracking record already exists for this user' },
        { status: 409 },
      );
    }

    // Get tracking information from unified tracking service
    let trackingResponse;
    try {
      trackingResponse = await UnifiedTrackingService.trackShipment({ trackingNumber, carrier });
    } catch (error) {
      console.error('❌ Tracking service error:', error);
      return NextResponse.json(
        {
          error: 'Failed to track shipment',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 400 },
      );
    }

    // Process the tracking response
    const processedData = UnifiedTrackingService.processTrackingResponse(trackingResponse);
    const now = new Date().toISOString();

    // Create tracking record in Appwrite
    const trackingData: Omit<ShipmentTracking, '$id'> = {
      trackingNumber: processedData.trackingNumber!,
      carrier: processedData.carrier!,
      userId: user.$id,
      status: processedData.status!,
      eta: processedData.eta || undefined,
      serviceLevel: processedData.serviceLevel!,
      addressFrom: processedData.addressFrom!,
      addressTo: processedData.addressTo!,
      trackingHistory: processedData.trackingHistory!,
      lastUpdated: processedData.lastUpdated!,
      createdAt: now,
      updatedAt: now,
    };

    const newTrackingRecord = await serverDatabases.createDocument(
      DATABASE_ID,
      TRACKING_COLLECTION_ID,
      ID.unique(),
      trackingData,
    );

    return NextResponse.json(
      {
        trackingRecord: newTrackingRecord,
        trackingData: trackingResponse,
        source: trackingResponse.source,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('❌ Error creating tracking record:', error);
    return NextResponse.json(
      {
        error: 'Failed to create tracking record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
