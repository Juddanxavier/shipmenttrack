'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Trash2,
  Settings,
  Clock,
  AlertCircle,
  CheckCircle,
  Info,
  X,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useNotifications } from '@/hooks/use-notifications-simple';
import { useSessionStore } from '@/stores/session-store';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface NotificationBellProps {
  className?: string;
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'text-red-600 dark:text-red-400';
    case 'medium':
      return 'text-yellow-600 dark:text-yellow-400';
    case 'low':
      return 'text-blue-600 dark:text-blue-400';
    default:
      return 'text-gray-600 dark:text-gray-400';
  }
};

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case 'high':
      return (
        <Badge variant="destructive" className="text-xs">
          High
        </Badge>
      );
    case 'medium':
      return (
        <Badge variant="secondary" className="text-xs">
          Medium
        </Badge>
      );
    case 'low':
      return (
        <Badge variant="outline" className="text-xs">
          Low
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-xs">
          Normal
        </Badge>
      );
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'lead':
      return <AlertCircle className="h-4 w-4 text-blue-500" />;
    case 'system':
      return <Info className="h-4 w-4 text-gray-500" />;
    case 'success':
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case 'warning':
      return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    case 'error':
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    default:
      return <Info className="h-4 w-4 text-gray-500" />;
  }
};

export function NotificationBellSimple({ className }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { userId } = useSessionStore();

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh,
  } = useNotifications({
    userId: userId ?? '',
    limit: 10,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen for notification creation events and refresh
  useEffect(() => {
    const handleNotificationCreated = () => {
      refresh();
    };

    window.addEventListener('notification-created', handleNotificationCreated);
    return () => window.removeEventListener('notification-created', handleNotificationCreated);
  }, [refresh]);

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleMarkAsRead = async (notificationId: string) => {
    await markAsRead(notificationId);
  };

  const handleDeleteNotification = async (notificationId: string) => {
    await deleteNotification(notificationId);
  };

  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      {/* Notification Bell Button */}
      <Button
        variant="ghost"
        size="sm"
        className="hover:bg-muted relative h-10 w-10 rounded-full p-0"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs font-medium"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="bg-background absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b p-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-full">
                <Bell className="text-primary h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Notifications</h3>
                <p className="text-muted-foreground text-xs">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={refresh}
                disabled={loading}
                title="Refresh notifications"
              >
                <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Notifications List */}
          <ScrollArea className="max-h-80">
            {loading ? (
              <div className="flex items-center justify-center p-6">
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Loading notifications...
                </div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="bg-muted mb-3 flex h-12 w-12 items-center justify-center rounded-full">
                  <BellOff className="text-muted-foreground h-6 w-6" />
                </div>
                <h4 className="text-foreground text-sm font-medium">No notifications</h4>
                <p className="text-muted-foreground mt-1 text-xs">
                  We&apos;ll notify you when something important happens
                </p>
              </div>
            ) : (
              <div className="p-2">
                {notifications.map((notification, index) => (
                  <div key={notification.$id}>
                    <div
                      className={cn(
                        'hover:bg-muted/50 group relative rounded-lg p-3 transition-all',
                        !notification.readAt && 'bg-muted/30 border-l-primary border-l-2',
                      )}
                    >
                      {/* Notification Content */}
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">{getTypeIcon(notification.type)}</div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="line-clamp-1 text-sm font-medium leading-tight">
                                {notification.title}
                              </h4>
                              {notification.data && (
                                <div className="text-muted-foreground mt-1 text-xs">
                                  {(() => {
                                    try {
                                      const data = JSON.parse(notification.data);
                                      if (data.assignedBy ?? data.updatedBy) {
                                        const senderId = data.assignedBy ?? data.updatedBy;
                                        return (
                                          <span className="inline-flex items-center gap-1">
                                            <span className="bg-muted-foreground h-1 w-1 rounded-full"></span>
                                            {senderId === userId
                                              ? 'You'
                                              : `User ${senderId.slice(-4)}`}
                                          </span>
                                        );
                                      }
                                    } catch (e) {
                                      // Data is not JSON, ignore
                                    }
                                    return null;
                                  })()}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <div className="flex items-center gap-1">
                          {!notification.readAt && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => handleMarkAsRead(notification.$id)}
                              title="Mark as read"
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive h-6 w-6 p-0"
                            onClick={() => handleDeleteNotification(notification.$id)}
                            title="Delete notification"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    {index < notifications.length - 1 && <Separator className="mx-3 my-1" />}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="border-t p-3">
              <div className="flex items-center justify-between">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={handleMarkAllAsRead}
                  >
                    Mark all as read
                  </Button>
                )}
                <Link href="/admin/notifications">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={() => setIsOpen(false)}
                  >
                    <ExternalLink className="mr-1 h-3 w-3" />
                    View all notifications
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
