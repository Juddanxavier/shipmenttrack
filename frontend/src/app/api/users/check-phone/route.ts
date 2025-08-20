import { NextRequest, NextResponse } from 'next/server';
import { serverDatabases } from '@/config/appwrite.server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();

    if (!phone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
    const collectionId = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID ?? 'users';

    // Query for existing phone number
    const response = await serverDatabases.listDocuments(databaseId, collectionId, [
      `phone=${phone}`,
    ]);

    const exists = response.documents.length > 0;

    return NextResponse.json({
      exists,
      message: exists ? 'Phone number already registered' : 'Phone number available',
    });
  } catch (error) {
    console.error('Error checking phone number:', error);
    return NextResponse.json({ error: 'Failed to check phone number' }, { status: 500 });
  }
}
