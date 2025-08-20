'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, Check, Trash2, Filter, Search, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useNotifications } from '@/hooks/use-notifications-simple';
import { useSessionStore } from '@/stores/session-store';
import { cn } from '@/lib/utils';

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
      return <Bell className="h-4 w-4 text-blue-500" />;
    case 'system':
      return <Bell className="h-4 w-4 text-gray-500" />;
    case 'success':
      return <Check className="h-4 w-4 text-green-500" />;
    case 'warning':
      return <Bell className="h-4 w-4 text-yellow-500" />;
    case 'error':
      return <Bell className="h-4 w-4 text-red-500" />;
    default:
      return <Bell className="h-4 w-4 text-gray-500" />;
  }
};

export default function NotificationsPage() {
  const { userId } = useSessionStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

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
    limit: 100, // Show more notifications on the page
  });

  // Filter notifications based on search and filters
  const filteredNotifications = notifications.filter((notification) => {
    const matchesSearch =
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'unread' && !notification.readAt) ||
      (statusFilter === 'read' && notification.readAt);

    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    const matchesPriority = priorityFilter === 'all' || notification.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesType && matchesPriority;
  });

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleMarkAsRead = async (notificationId: string) => {
    await markAsRead(notificationId);
  };

  const handleDeleteNotification = async (notificationId: string) => {
    await deleteNotification(notificationId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 168) {
      // 7 days
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="container mx-auto space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button onClick={handleMarkAllAsRead} className="flex items-center gap-2">
              <Check className="h-4 w-4" />
              Mark all as read
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform" />
                <Input
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="lead">Lead</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {filteredNotifications.length} notification
            {filteredNotifications.length !== 1 ? 's' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-muted-foreground flex items-center gap-2">
                <RefreshCw className="h-5 w-5 animate-spin" />
                Loading notifications...
              </div>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                <BellOff className="text-muted-foreground h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium">No notifications found</h3>
              <p className="text-muted-foreground mt-1">
                {searchTerm ||
                statusFilter !== 'all' ||
                typeFilter !== 'all' ||
                priorityFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : "You're all caught up!"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification, index) => (
                <div key={notification.$id}>
                  <div
                    className={cn(
                      'hover:bg-muted/50 group relative rounded-lg border p-4 transition-all',
                      !notification.readAt && 'border-l-primary bg-muted/30 border-l-4',
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-1 flex-shrink-0">{getTypeIcon(notification.type)}</div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex items-start justify-between gap-4">
                          <h3 className="text-sm font-medium leading-tight">
                            {notification.title}
                          </h3>
                          <div className="flex flex-shrink-0 items-center gap-2">
                            {getPriorityBadge(notification.priority)}
                            <span className="text-muted-foreground text-xs">
                              {formatDate(notification.$createdAt)}
                            </span>
                          </div>
                        </div>

                        <p className="text-muted-foreground mb-2 text-sm leading-relaxed">
                          {notification.message}
                        </p>

                        {notification.data && (
                          <div className="text-muted-foreground text-xs">
                            {(() => {
                              try {
                                const data = JSON.parse(notification.data);
                                if (data.assignedBy ?? data.updatedBy) {
                                  const senderId = data.assignedBy ?? data.updatedBy;
                                  return (
                                    <span className="inline-flex items-center gap-1">
                                      <span className="bg-muted-foreground h-1 w-1 rounded-full"></span>
                                      {senderId === userId ? 'You' : `User ${senderId.slice(-4)}`}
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

                      <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                        {!notification.readAt && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handleMarkAsRead(notification.$id)}
                            title="Mark as read"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                          onClick={() => handleDeleteNotification(notification.$id)}
                          title="Delete notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  {index < filteredNotifications.length - 1 && <Separator className="my-4" />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
