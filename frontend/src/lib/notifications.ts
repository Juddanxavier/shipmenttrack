// Production-Grade Notification Service
// Consolidated and optimized for performance and maintainability

import {
  NotificationType,
  NotificationPriority,
  NotificationStatus,
  DeliveryChannel,
  NotificationRecipient,
} from '@/types/notification';

// Production-ready notification service
export class NotificationService {
  private static instance: NotificationService;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Create a notification
  async createNotification(data: {
    type: NotificationType;
    priority: NotificationPriority;
    title: string;
    message: string;
    recipients: NotificationRecipient[];
    channels: DeliveryChannel[];
    data?: Record<string, any>;
  }): Promise<any> {
    try {
      // Create user notifications for each recipient
      const promises = data.recipients.map(async (recipient) => {
        const response = await fetch('/api/notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: recipient.userId,
            type: data.type,
            priority: data.priority,
            title: data.title,
            message: data.message,
            data: data.data,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to create notification: ${response.statusText}`);
        }

        return response.json();
      });

      await Promise.all(promises);
      return { success: true };
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Get user notifications with pagination and filters
  async getUserNotifications(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      isRead?: boolean;
      type?: NotificationType;
      priority?: NotificationPriority;
    } = {},
  ): Promise<any[]> {
    try {
      const { limit = 50, offset = 0, isRead, type, priority } = options;
      const params = new URLSearchParams({
        userId,
        limit: limit.toString(),
        offset: offset.toString(),
      });

      if (isRead !== undefined) {
        params.append('isRead', isRead.toString());
      }

      if (type) {
        params.append('type', type);
      }

      if (priority) {
        params.append('priority', priority);
      }

      const response = await fetch(`/api/notifications?${params}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch notifications: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      return [];
    }
  }

  // Mark notification as read
  async markAsRead(userNotificationId: string): Promise<void> {
    try {
      const response = await fetch(`/api/notifications/${userNotificationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isRead: true }),
      });

      if (!response.ok) {
        throw new Error(`Failed to mark notification as read: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read for a user
  async markAllAsRead(userId: string): Promise<void> {
    try {
      const response = await fetch(`/api/notifications/preferences`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          markAllAsRead: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to mark all notifications as read: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Delete notification
  async deleteNotification(userNotificationId: string): Promise<void> {
    try {
      const response = await fetch(`/api/notifications/${userNotificationId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete notification: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Get notification statistics
  async getNotificationStats(userId: string): Promise<{
    total: number;
    unread: number;
    read: number;
    byType: Record<string, number>;
    byPriority: Record<string, number>;
  }> {
    try {
      const response = await fetch(`/api/notifications/stats?userId=${userId}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch notification stats: ${response.statusText}`);
      }

      const stats = await response.json();
      return {
        ...stats,
        byType: stats.byType ?? {},
        byPriority: stats.byPriority ?? {},
      };
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      return {
        total: 0,
        unread: 0,
        read: 0,
        byType: {},
        byPriority: {},
      };
    }
  }

  // Get notification templates
  async getNotificationTemplates(): Promise<any[]> {
    try {
      const response = await fetch('/api/notifications/templates');

      if (!response.ok) {
        throw new Error(`Failed to fetch notification templates: ${response.statusText}`);
      }

      const data = await response.json();
      return data.templates ?? [];
    } catch (error) {
      console.error('Error fetching notification templates:', error);
      return [];
    }
  }

  // Update notification preferences
  async updatePreferences(
    userId: string,
    preferences: {
      email?: boolean;
      push?: boolean;
      sms?: boolean;
      types?: NotificationType[];
    },
  ): Promise<void> {
    try {
      const response = await fetch(`/api/notifications/preferences`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          ...preferences,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update notification preferences: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();
