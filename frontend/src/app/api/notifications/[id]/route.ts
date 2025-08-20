import { NextRequest, NextResponse } from 'next/server';
import { serverDatabases } from '@/config/appwrite.server';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const USER_NOTIFICATIONS_COLLECTION_ID = 'user_notifications';

export const runtime = 'nodejs';

// PATCH /api/notifications/[id] - Mark notification as read
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { isRead } = body;

    const updatedNotification = await serverDatabases.updateDocument(
      DATABASE_ID,
      USER_NOTIFICATIONS_COLLECTION_ID,
      id,
      {
        isRead: isRead ?? true,
        readAt: isRead ? new Date().toISOString() : null,
      },
    );

    return NextResponse.json(updatedNotification);
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}

// DELETE /api/notifications/[id] - Delete notification
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    await serverDatabases.deleteDocument(DATABASE_ID, USER_NOTIFICATIONS_COLLECTION_ID, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 });
  }
}
