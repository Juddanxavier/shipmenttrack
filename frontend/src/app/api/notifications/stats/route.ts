import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications';
import { notificationDeliveryService } from '@/lib/notification-delivery';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const notificationId = searchParams.get('notificationId');

    if (notificationId) {
      // Get delivery stats for a specific notification
      const deliveryStats = await notificationDeliveryService.getDeliveryStats();
      return NextResponse.json({ deliveryStats });
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Get user notification stats
    const stats = await notificationService.getNotificationStats(userId);
    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    return NextResponse.json({ error: 'Failed to fetch notification stats' }, { status: 500 });
  }
}
