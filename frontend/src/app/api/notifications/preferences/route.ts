import { NextRequest, NextResponse } from 'next/server';
import { Query } from 'node-appwrite';
import { serverDatabases } from '@/config/appwrite.server';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const NOTIFICATION_PREFERENCES_COLLECTION_ID = 'notification_preferences';

export const runtime = 'nodejs';

// GET /api/notifications/preferences - Get user preferences
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const response = await serverDatabases.listDocuments(
      DATABASE_ID,
      NOTIFICATION_PREFERENCES_COLLECTION_ID,
      [Query.equal('userId', userId)],
    );

    if (response.documents.length > 0) {
      const prefs = response.documents[0];
      return NextResponse.json({
        userId: prefs.userId,
        email: prefs.email,
        sms: prefs.sms,
        whatsapp: prefs.whatsapp,
        push: prefs.push,
        inApp: prefs.inApp,
        quietHours: prefs.quietHours ? JSON.parse(prefs.quietHours) : null,
        categories: prefs.categories ? JSON.parse(prefs.categories) : {},
      });
    }

    // Return default preferences
    return NextResponse.json({
      userId,
      email: true,
      sms: true,
      whatsapp: true,
      push: true,
      inApp: true,
      quietHours: null,
      categories: {},
    });
  } catch (error) {
    console.error('Error fetching preferences:', error);
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
  }
}

// POST /api/notifications/preferences - Create or update preferences
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, ...preferences } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Check if preferences already exist
    const existingResponse = await serverDatabases.listDocuments(
      DATABASE_ID,
      NOTIFICATION_PREFERENCES_COLLECTION_ID,
      [Query.equal('userId', userId)],
    );

    const updatedPrefs = {
      userId,
      ...preferences,
      quietHours: preferences.quietHours ? JSON.stringify(preferences.quietHours) : null,
      categories: preferences.categories ? JSON.stringify(preferences.categories) : null,
    };

    let result;
    if (existingResponse.documents.length > 0) {
      // Update existing preferences
      result = await serverDatabases.updateDocument(
        DATABASE_ID,
        NOTIFICATION_PREFERENCES_COLLECTION_ID,
        existingResponse.documents[0].$id,
        updatedPrefs,
      );
    } else {
      // Create new preferences
      result = await serverDatabases.createDocument(
        DATABASE_ID,
        NOTIFICATION_PREFERENCES_COLLECTION_ID,
        'unique()',
        updatedPrefs,
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error updating preferences:', error);
    return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
  }
}
