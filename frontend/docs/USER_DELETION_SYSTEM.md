# User Deletion System with Cascade Deletion

## Overview

The user deletion system implements proper cascade deletion to ensure that when a user is deleted, all their associated data is also removed. This prevents orphaned data and maintains data integrity.

## Features

### 🔒 Secure Deletion

- **Admin-only access**: Only admin users can delete other users
- **Self-deletion prevention**: Users cannot delete their own accounts
- **Country-based filtering**: Admins can only manage users from their own country
- **Authentication required**: All deletion operations require valid admin authentication

### 📋 Cascade Deletion

When a user is deleted, the following data is automatically removed:

1. **Leads** - All leads created by the user (`adminId` matches user ID)
2. **Tracking Records** - All shipment tracking records owned by the user (`userId` matches user ID)
3. **Notifications** - All notifications for the user (`userId` matches user ID)
4. **Team Memberships** - User is removed from all teams
5. **User Account** - The user account itself is deleted from Appwrite

### 👀 Deletion Preview

Before deleting a user, admins can see a preview of what data will be deleted:

- Count of leads, tracking records, notifications, and team memberships
- Real-time preview without actually deleting anything
- Error reporting if some data cannot be counted

## API Endpoints

### DELETE `/api/users/[id]`

Deletes a user and all associated data.

**Request:**

```http
DELETE /api/users/64f1a2b3c4d5e6f7g8h9i0j1
Authorization: Cookie: session=...
```

**Response:**

```json
{
  "success": true,
  "message": "User and all associated data deleted successfully",
  "deletedData": {
    "leads": 5,
    "trackingRecords": 12,
    "notifications": 8,
    "teams": 1
  },
  "errors": []
}
```

### GET `/api/users/[id]/preview`

Shows a preview of what data will be deleted without actually deleting anything.

**Request:**

```http
GET /api/users/64f1a2b3c4d5e6f7g8h9i0j1/preview
Authorization: Cookie: session=...
```

**Response:**

```json
{
  "success": true,
  "preview": {
    "leads": 5,
    "trackingRecords": 12,
    "notifications": 8,
    "teams": 1,
    "errors": []
  },
  "message": "This is a preview of data that will be deleted. No data has been deleted yet."
}
```

## Frontend Implementation

### User Management Page

Located at `/admin/users`, this page provides:

- **User List**: Table showing admin users from the same country as the requesting admin
- **Delete Action**: Delete button for each user (disabled for self)
- **Deletion Dialog**: Confirmation dialog with deletion preview
- **Statistics**: Cards showing total users and country-specific information
- **Search Functionality**: Search users by name, email, or team
- **Country Filtering**: Only shows users from the admin's own country

### Key Components

#### DeleteUserDialog

- Shows user information and deletion preview
- Displays count of data that will be deleted
- Confirmation button with loading state
- Error handling and user feedback

#### UsersPage

- Fetches and displays admin users
- Handles user deletion with cascade
- Shows success/error notifications
- Prevents self-deletion

## Database Relationships

### Leads Collection

```typescript
{
  adminId: string, // References user who created the lead
  // ... other lead fields
}
```

### Tracking Collection

```typescript
{
  userId: string, // References user who owns the tracking record
  // ... other tracking fields
}
```

### Notifications Collection

```typescript
{
  userId: string, // References user who receives the notification
  // ... other notification fields
}
```

## Error Handling

The system handles errors gracefully:

1. **Partial Failures**: If some data deletion fails, the process continues with other deletions
2. **Error Reporting**: All errors are logged and reported back to the user
3. **Rollback Prevention**: Once started, the deletion process cannot be rolled back
4. **User Feedback**: Clear error messages are shown to the admin

## Security Considerations

### Authentication

- All endpoints require valid admin authentication
- Session validation through cookies
- Admin role verification

### Authorization

- Only admin users can access deletion endpoints
- Self-deletion is prevented
- Country-based access control - admins can only manage users from their own country
- Team-based access control

### Data Protection

- Cascade deletion ensures no orphaned data
- Proper cleanup of all user-related data
- Audit trail through console logging

## Usage Instructions

### For Admins

1. **Access User Management**:
   - Navigate to `/admin/users`
   - View all admin users in the system

2. **Delete a User**:
   - Click the "Delete" button next to a user
   - Review the deletion preview
   - Confirm the deletion in the dialog

3. **Monitor Deletion**:
   - Watch for success/error notifications
   - Check console logs for detailed deletion progress
   - Verify data has been removed from other admin pages

### For Developers

1. **Adding New User-Related Data**:
   - Ensure new collections include `userId` or `adminId` fields
   - Update the cascade deletion functions in `user-management.ts`
   - Add deletion logic to the API endpoint

2. **Testing the System**:
   - Create test users with associated data
   - Test deletion with various data scenarios
   - Verify all data is properly cleaned up

## Monitoring and Logging

### Console Logs

The system provides detailed logging:

```
🗑️ Starting cascade deletion for user: 64f1a2b3c4d5e6f7g8h9i0j1
📋 Deleting user leads...
✅ Deleted lead: 64f1a2b3c4d5e6f7g8h9i0j2
📋 Deleted 5 leads
📦 Deleting user tracking records...
✅ Deleted tracking record: 64f1a2b3c4d5e6f7g8h9i0j3
📦 Deleted 12 tracking records
🔔 Deleting user notifications...
✅ Deleted notification: 64f1a2b3c4d5e6f7g8h9i0j4
🔔 Deleted 8 notifications
👥 Removing user from teams...
✅ Removed from team: INDIA_ADMIN
👥 Removed from 1 teams
👤 Deleting user account...
✅ User account deleted: 64f1a2b3c4d5e6f7g8h9i0j1
🎉 Cascade deletion completed for user: 64f1a2b3c4d5e6f7g8h9i0j1
```

### Error Tracking

- All errors are logged with context
- Error messages are user-friendly
- Failed operations are reported but don't stop the process

## Future Enhancements

### Planned Features

1. **Soft Delete**: Option to deactivate users instead of permanent deletion
2. **Data Export**: Export user data before deletion
3. **Bulk Operations**: Delete multiple users at once
4. **Audit Trail**: Track who deleted which user and when
5. **Recovery Options**: Time-limited recovery of deleted users

### Potential Improvements

1. **Background Processing**: Handle large deletions in background jobs
2. **Progress Tracking**: Real-time progress updates for large deletions
3. **Data Archiving**: Archive deleted data instead of permanent deletion
4. **Notification System**: Notify other admins of user deletions

## Troubleshooting

### Common Issues

1. **User Not Found**:
   - Verify the user ID is correct
   - Check if the user was already deleted

2. **Permission Denied**:
   - Ensure you're logged in as an admin
   - Check your team membership

3. **Partial Deletion**:
   - Check console logs for specific errors
   - Some data may be locked or in use

4. **Preview Loading Issues**:
   - Check network connectivity
   - Verify API endpoints are accessible

### Support

For issues with the user deletion system:

1. Check console logs for detailed error messages
2. Verify admin permissions and team membership
3. Contact system administrator for assistance
