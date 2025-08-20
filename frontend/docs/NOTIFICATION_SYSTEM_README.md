# Simple Notification System

A clean, production-ready notification system built with Appwrite and Next.js.

## 🚀 Features

- ✅ **Simple & Clean**: Minimal, focused implementation
- ✅ **Production Ready**: Proper error handling and TypeScript types
- ✅ **Appwrite Native**: Uses Appwrite's best practices
- ✅ **Real-time Updates**: Auto-refresh with configurable intervals
- ✅ **User Preferences**: Per-user notification settings
- ✅ **Type Safe**: Full TypeScript support
- ✅ **Scalable**: Efficient database queries and indexing

## 📁 File Structure

```
frontend/
├── src/
│   ├── lib/
│   │   └── notifications-simple.ts          # Core notification service
│   ├── hooks/
│   │   └── use-notifications-simple.ts      # React hooks
│   ├── components/
│   │   └── notifications/
│   │       └── notification-bell-simple.tsx # UI component
│   └── app/
│       └── api/
│           └── notifications-simple/        # API routes
│               ├── route.ts
│               ├── [id]/route.ts
│               └── preferences/route.ts
├── scripts/
│   └── setup-notifications-simple.js        # Database setup
└── NOTIFICATION_SYSTEM_README.md            # This file
```

## 🗄️ Database Schema

### Notifications Collection

```typescript
interface Notification {
  $id: string;
  userId: string; // User who receives the notification
  title: string; // Notification title
  message: string; // Notification message
  type: string; // Type: 'lead', 'system', 'alert', etc.
  priority: 'low' | 'medium' | 'high';
  isRead: boolean; // Read status
  data?: string; // Additional JSON data
  $createdAt: string; // Appwrite auto-generated
  $updatedAt: string; // Appwrite auto-generated
}
```

### Notification Preferences Collection

```typescript
interface NotificationPreferences {
  $id: string;
  userId: string; // User ID
  email: boolean; // Email notifications
  sms: boolean; // SMS notifications
  push: boolean; // Push notifications
  inApp: boolean; // In-app notifications
  $createdAt: string;
  $updatedAt: string;
}
```

## 🔧 Setup

### 1. Database Setup

```bash
# Set your Appwrite API key
export APPWRITE_API_KEY="your-api-key"

# Run the setup script
node scripts/setup-notifications-simple.js
```

### 2. Environment Variables

Add to your `.env` file:

```env
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
APPWRITE_API_KEY=your-server-api-key
```

## 📡 API Endpoints

### Notifications

- `GET /api/notifications-simple?userId=123` - Get user notifications
- `POST /api/notifications-simple` - Create notification
- `PATCH /api/notifications-simple/[id]` - Mark as read
- `DELETE /api/notifications-simple/[id]` - Delete notification

### Preferences

- `GET /api/notifications-simple/preferences?userId=123` - Get preferences
- `POST /api/notifications-simple/preferences` - Update preferences

## 🎣 React Hooks

### useNotifications

```typescript
const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications({
  userId: 'user-123',
  limit: 50,
  autoRefresh: true,
  refreshInterval: 30000,
});
```

### useNotificationPreferences

```typescript
const { preferences, loading, updatePreferences } = useNotificationPreferences('user-123');
```

### useNotificationSender

```typescript
const { sendNotification } = useNotificationSender();

// Send a notification
await sendNotification({
  userId: 'user-123',
  title: 'New Lead',
  message: 'You have a new lead assigned',
  type: 'lead',
  priority: 'high',
  data: { leadId: 'lead-456' },
});
```

## 🧩 Components

### NotificationBell

```typescript
import { NotificationBell } from '@/components/notifications/notification-bell-simple';

<NotificationBell userId="user-123" />
```

## 🔄 Integration Examples

### 1. Admin Layout Integration

```typescript
// In admin layout
import { NotificationBell } from '@/components/notifications/notification-bell-simple';

<NotificationBell userId={userData.$id} />
```

### 2. Lead Creation Notification

```typescript
// In leads page
import { useNotificationSender } from '@/hooks/use-notifications-simple';

const { sendNotification } = useNotificationSender();

// When creating a lead
await sendNotification({
  userId: currentUserId,
  title: 'New Lead Created',
  message: `Lead "${leadData.customerName}" has been created`,
  type: 'lead',
  priority: 'medium',
  data: { leadId: leadData.$id },
});
```

### 3. System Notifications

```typescript
// System-wide notifications
await sendNotification({
  userId: 'admin-user-id',
  title: 'System Update',
  message: 'System maintenance completed successfully',
  type: 'system',
  priority: 'low',
});
```

## 🧪 Testing

### Test API Endpoint

```bash
# Test the notification system
curl "http://localhost:3000/api/test-notifications?userId=test-user"
```

### Manual Testing

1. Start your development server
2. Navigate to `/admin`
3. Check if notification bell appears
4. Create a lead to trigger notifications
5. Click the bell to view notifications

## 🚀 Production Deployment

### 1. Environment Setup

- Set production Appwrite endpoint
- Configure production API keys
- Update database IDs if needed

### 2. Performance Optimization

- Enable caching for notification preferences
- Use pagination for large notification lists
- Implement notification cleanup for old notifications

### 3. Monitoring

- Monitor API response times
- Track notification delivery rates
- Set up error alerts for failed notifications

## 🔧 Customization

### Adding New Notification Types

```typescript
// In notification-bell-simple.tsx
function getNotificationIcon(type: string) {
  switch (type) {
    case 'lead':
      return '📋';
    case 'system':
      return '🔧';
    case 'payment':
      return '💳'; // Add new type
    default:
      return '🔔';
  }
}
```

### Custom Priority Colors

```typescript
function getPriorityColor(priority: string) {
  switch (priority) {
    case 'high':
      return 'border-red-200 bg-red-50';
    case 'medium':
      return 'border-yellow-200 bg-yellow-50';
    case 'low':
      return 'border-blue-200 bg-blue-50';
    case 'urgent':
      return 'border-purple-200 bg-purple-50'; // Add new priority
    default:
      return '';
  }
}
```

## 🐛 Troubleshooting

### Common Issues

1. **"Collection not found"**
   - Run the setup script: `node scripts/setup-notifications-simple.js`

2. **"API key not found"**
   - Check your environment variables
   - Ensure `APPWRITE_API_KEY` is set

3. **"Invalid query syntax"**
   - Verify collection attributes exist
   - Check query parameters

4. **Notifications not appearing**
   - Check browser console for errors
   - Verify user ID is correct
   - Test API endpoints directly

### Debug Mode

```typescript
// Enable debug logging
const { notifications, error } = useNotifications({
  userId: 'user-123',
  debug: true, // Add debug flag
});
```

## 📈 Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Email/SMS delivery integration
- [ ] Notification templates
- [ ] Bulk operations
- [ ] Advanced filtering
- [ ] Notification analytics
- [ ] Push notifications
- [ ] Notification scheduling

## 🤝 Contributing

1. Follow the existing code style
2. Add TypeScript types for new features
3. Include error handling
4. Write tests for new functionality
5. Update this README for new features

---

**Built with ❤️ using Appwrite and Next.js**
