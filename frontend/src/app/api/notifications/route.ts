import { NextRequest, NextResponse } from 'next/server';
import { Query } from 'node-appwrite';
import { serverDatabases } from '@/config/appwrite.server';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const USER_NOTIFICATIONS_COLLECTION_ID = 'user_notifications';
const NOTIFICATION_PREFERENCES_COLLECTION_ID = 'notification_preferences';

export const runtime = 'nodejs';

// GET /api/notifications - Get user notifications
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') ?? '50');
    const isRead = searchParams.get('isRead');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const queries = [Query.equal('userId', userId)];
    if (isRead !== null && isRead !== undefined) {
      queries.push(Query.equal('isRead', isRead === 'true'));
    }

    const response = await serverDatabases.listDocuments(
      DATABASE_ID,
      USER_NOTIFICATIONS_COLLECTION_ID,
      queries,
    );

    return NextResponse.json({
      notifications: response.documents,
      total: response.documents.length,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

// POST /api/notifications - Create notification
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, type, priority, title, message, data } = body;

    if (!userId || !type || !priority || !title || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const notification = await serverDatabases.createDocument(
      DATABASE_ID,
      USER_NOTIFICATIONS_COLLECTION_ID,
      'unique()',
      {
        userId,
        notificationId: 'unique()', // Generate a unique notification ID
        type,
        priority,
        title,
        message,
        status: 'pending',
        isRead: false,
        data: data ? JSON.stringify(data) : null,
      },
    );

    return NextResponse.json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        error: 'Failed to create notification',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { notificationId, action, userId } = body;

    if (!notificationId || !action) {
      return NextResponse.json(
        { error: 'Notification ID and action are required' },
        { status: 400 },
      );
    }

    switch (action) {
      case 'markAsRead': {
        if (!userId) {
          return NextResponse.json(
            { error: 'User ID is required for markAsRead action' },
            { status: 400 },
          );
        }
        const updatedNotification = await serverDatabases.updateDocument(
          DATABASE_ID,
          USER_NOTIFICATIONS_COLLECTION_ID,
          notificationId,
          { isRead: true },
        );
        return NextResponse.json({ notification: updatedNotification });
      }

      case 'markAllAsRead': {
        if (!userId) {
          return NextResponse.json(
            { error: 'User ID is required for markAllAsRead action' },
            { status: 400 },
          );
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
            { isRead: true },
          ),
        );

        await Promise.all(updatePromises);
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const notificationId = searchParams.get('id');

    if (!notificationId) {
      return NextResponse.json({ error: 'Notification ID is required' }, { status: 400 });
    }

    await serverDatabases.deleteDocument(
      DATABASE_ID,
      USER_NOTIFICATIONS_COLLECTION_ID,
      notificationId,
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 });
  }
}
