import { NextRequest, NextResponse } from 'next/server';
import { Query } from 'node-appwrite';
import { serverDatabases } from '@/config/appwrite.server';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const USER_NOTIFICATIONS_COLLECTION_ID = 'user_notifications';

export const runtime = 'nodejs';

// POST /api/notifications/mark-all-read - Mark all notifications as read for a user
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Get all unread notifications for the user
    const unreadNotifications = await serverDatabases.listDocuments(
      DATABASE_ID,
      USER_NOTIFICATIONS_COLLECTION_ID,
      [Query.equal('userId', userId), Query.equal('isRead', false)],
    );

    // Update each notification individually
    const updatePromises = unreadNotifications.documents.map((notification) =>
      serverDatabases.updateDocument(
        DATABASE_ID,
        USER_NOTIFICATIONS_COLLECTION_ID,
        notification.$id,
        {
          isRead: true,
          readAt: new Date().toISOString(),
        },
      ),
    );

    await Promise.all(updatePromises);
    return NextResponse.json({ success: true, updatedCount: unreadNotifications.documents.length });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return NextResponse.json({ error: 'Failed to mark notifications as read' }, { status: 500 });
  }
}
