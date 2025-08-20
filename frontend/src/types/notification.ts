export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  SYSTEM = 'system',
  LEAD_ASSIGNED = 'lead_assigned',
  LEAD_UPDATED = 'lead_updated',
  LEAD_COMPLETED = 'lead_completed',
  CUSTOMER_CREATED = 'customer_created',
  PAYMENT_RECEIVED = 'payment_received',
  TASK_DUE = 'task_due',
  REMINDER = 'reminder',
  ANNOUNCEMENT = 'announcement',
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum DeliveryChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  WHATSAPP = 'whatsapp',
  PUSH = 'push',
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: NotificationType;
  subject: string;
  body: string;
  channels: DeliveryChannel[];
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecipient {
  userId: string;
  email?: string;
  phone?: string;
  name: string;
  preferences: {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
    push: boolean;
    inApp: boolean;
  };
}

export interface NotificationData {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  data?: Record<string, any>;
  templateId?: string;
  recipients: NotificationRecipient[];
  channels: DeliveryChannel[];
  scheduledAt?: string;
  expiresAt?: string;
  status: NotificationStatus;
  deliveryAttempts: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
  readAt?: string;
}

export interface UserNotification {
  id: string;
  userId: string;
  notificationId: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  data?: Record<string, any>;
  status: NotificationStatus;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  userId: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  push: boolean;
  inApp: boolean;
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string; // HH:mm format
    timezone: string;
  };
  categories: {
    [key in NotificationType]: boolean;
  };
  updatedAt: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
}

export interface NotificationFilters {
  type?: NotificationType[];
  priority?: NotificationPriority[];
  status?: NotificationStatus[];
  isRead?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
}

export interface NotificationBulkData {
  templateId: string;
  recipients: NotificationRecipient[];
  variables?: Record<string, any>;
  scheduledAt?: string;
  priority?: NotificationPriority;
  channels?: DeliveryChannel[];
}
