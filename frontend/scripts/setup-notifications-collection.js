const { Client, Databases } = require('node-appwrite');

// Initialize Appwrite client
const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT || 'http://localhost/v1')
  .setProject(process.env.APPWRITE_PROJECT_ID || '68938d1e003b8e5ca7f1')
  .setKey(
    process.env.APPWRITE_API_KEY ||
      'standard_e4f6f272e1fd5f8cc32ed98cccb9d43b91068c4715a45018904d29b2b61c60cf455ff417f99b091732d743e417669da67a783a847c3e67d11752c2951241a13a90e10a11e2ab0173b6b5f8d6318ca0a0901469366f11cff3dc497066b9c28e7ab90996a2040ac8c96ccf73695d998bf6b4489c5eabef18066fa43731dadf8434',
  );

const databases = new Databases(client);

const DATABASE_ID = 'appshipment_db';

async function setupNotificationCollections() {
  try {
    console.log('🚀 Setting up notification collections...');

    // 1. Create notifications collection
    console.log('📝 Creating notifications collection...');
    try {
      await databases.createCollection(DATABASE_ID, 'notifications', 'Notifications');

      // Add attributes after collection creation
      console.log('📝 Adding notification attributes...');

      // Required attributes
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'type', 50, true);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'priority', 20, true);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'title', 255, true);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'message', 1000, true);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'recipients', 1000, true);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'channels', 500, true);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'status', 20, true);
      await databases.createIntegerAttribute(
        DATABASE_ID,
        'notifications',
        'deliveryAttempts',
        true,
      );
      await databases.createIntegerAttribute(DATABASE_ID, 'notifications', 'maxAttempts', true);

      // Optional attributes
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'data', 2000, false);
      await databases.createStringAttribute(DATABASE_ID, 'notifications', 'templateId', 36, false);
      await databases.createDatetimeAttribute(DATABASE_ID, 'notifications', 'scheduledAt', false);
      await databases.createDatetimeAttribute(DATABASE_ID, 'notifications', 'expiresAt', false);
      await databases.createDatetimeAttribute(DATABASE_ID, 'notifications', 'sentAt', false);
      await databases.createDatetimeAttribute(DATABASE_ID, 'notifications', 'readAt', false);

      // Create indexes
      await databases.createIndex(DATABASE_ID, 'notifications', 'idx_type', 'key', ['type']);
      await databases.createIndex(DATABASE_ID, 'notifications', 'idx_priority', 'key', [
        'priority',
      ]);
      await databases.createIndex(DATABASE_ID, 'notifications', 'idx_status', 'key', ['status']);
      await databases.createIndex(DATABASE_ID, 'notifications', 'idx_scheduled_at', 'key', [
        'scheduledAt',
      ]);

      console.log('✅ Notifications collection created successfully');
    } catch (error) {
      if (error.code === 409) {
        console.log('⚠️ Notifications collection already exists');
      } else {
        throw error;
      }
    }

    // 2. Create user_notifications collection
    console.log('👤 Creating user_notifications collection...');
    try {
      await databases.createCollection(DATABASE_ID, 'user_notifications', 'User Notifications');

      // Add attributes after collection creation
      console.log('📝 Adding user notification attributes...');

      // Required attributes
      await databases.createStringAttribute(DATABASE_ID, 'user_notifications', 'userId', 36, true);
      await databases.createStringAttribute(
        DATABASE_ID,
        'user_notifications',
        'notificationId',
        36,
        true,
      );
      await databases.createStringAttribute(DATABASE_ID, 'user_notifications', 'type', 50, true);
      await databases.createStringAttribute(
        DATABASE_ID,
        'user_notifications',
        'priority',
        20,
        true,
      );
      await databases.createStringAttribute(DATABASE_ID, 'user_notifications', 'title', 255, true);
      await databases.createStringAttribute(
        DATABASE_ID,
        'user_notifications',
        'message',
        1000,
        true,
      );
      await databases.createStringAttribute(DATABASE_ID, 'user_notifications', 'status', 20, true);
      await databases.createBooleanAttribute(DATABASE_ID, 'user_notifications', 'isRead', true);

      // Optional attributes
      await databases.createStringAttribute(DATABASE_ID, 'user_notifications', 'data', 2000, false);
      await databases.createDatetimeAttribute(DATABASE_ID, 'user_notifications', 'readAt', false);

      // Create indexes
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_user_id', 'key', [
        'userId',
      ]);
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_notification_id', 'key', [
        'notificationId',
      ]);
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_type', 'key', ['type']);
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_priority', 'key', [
        'priority',
      ]);
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_status', 'key', [
        'status',
      ]);
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_is_read', 'key', [
        'isRead',
      ]);
      await databases.createIndex(DATABASE_ID, 'user_notifications', 'idx_user_created', 'key', [
        'userId',
      ]);

      console.log('✅ User notifications collection created successfully');
    } catch (error) {
      if (error.code === 409) {
        console.log('⚠️ User notifications collection already exists');
      } else {
        throw error;
      }
    }

    // 3. Create notification_templates collection
    console.log('📋 Creating notification_templates collection...');
    try {
      await databases.createCollection(
        DATABASE_ID,
        'notification_templates',
        'Notification Templates',
      );

      // Add attributes after collection creation
      console.log('📝 Adding notification template attributes...');

      // Required attributes
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_templates',
        'templateName',
        255,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_templates',
        'type',
        50,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_templates',
        'subject',
        255,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_templates',
        'body',
        2000,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_templates',
        'channels',
        500,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_templates',
        'variables',
        1000,
        true,
      );
      await databases.createBooleanAttribute(
        DATABASE_ID,
        'notification_templates',
        'isActive',
        true,
      );

      // Create indexes
      await databases.createIndex(
        DATABASE_ID,
        'notification_templates',
        'idx_template_name',
        'key',
        ['templateName'],
      );
      await databases.createIndex(DATABASE_ID, 'notification_templates', 'idx_type', 'key', [
        'type',
      ]);
      await databases.createIndex(DATABASE_ID, 'notification_templates', 'idx_is_active', 'key', [
        'isActive',
      ]);

      console.log('✅ Notification templates collection created successfully');
    } catch (error) {
      if (error.code === 409) {
        console.log('⚠️ Notification templates collection already exists');
      } else {
        throw error;
      }
    }

    // 4. Create notification_preferences collection
    console.log('⚙️ Creating notification_preferences collection...');
    try {
      await databases.createCollection(
        DATABASE_ID,
        'notification_preferences',
        'Notification Preferences',
      );

      // Add attributes after collection creation
      console.log('📝 Adding notification preference attributes...');

      // Required attributes
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_preferences',
        'userId',
        36,
        true,
      );
      await databases.createBooleanAttribute(
        DATABASE_ID,
        'notification_preferences',
        'email',
        true,
      );
      await databases.createBooleanAttribute(DATABASE_ID, 'notification_preferences', 'sms', true);
      await databases.createBooleanAttribute(
        DATABASE_ID,
        'notification_preferences',
        'whatsapp',
        true,
      );
      await databases.createBooleanAttribute(DATABASE_ID, 'notification_preferences', 'push', true);
      await databases.createBooleanAttribute(
        DATABASE_ID,
        'notification_preferences',
        'inApp',
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_preferences',
        'quietHours',
        500,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_preferences',
        'categories',
        2000,
        true,
      );

      // Create indexes
      await databases.createIndex(DATABASE_ID, 'notification_preferences', 'idx_user_id', 'key', [
        'userId',
      ]);

      console.log('✅ Notification preferences collection created successfully');
    } catch (error) {
      if (error.code === 409) {
        console.log('⚠️ Notification preferences collection already exists');
      } else {
        throw error;
      }
    }

    // 5. Create notification_delivery_logs collection
    console.log('📊 Creating notification_delivery_logs collection...');
    try {
      await databases.createCollection(
        DATABASE_ID,
        'notification_delivery_logs',
        'Notification Delivery Logs',
      );

      // Add attributes after collection creation
      console.log('📝 Adding notification delivery log attributes...');

      // Required attributes
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'notificationId',
        36,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'userId',
        36,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'channel',
        20,
        true,
      );
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'status',
        20,
        true,
      );
      await databases.createIntegerAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'attempt',
        true,
      );

      // Optional attributes
      await databases.createStringAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'error',
        500,
        false,
      );
      await databases.createDatetimeAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'sentAt',
        false,
      );
      await databases.createDatetimeAttribute(
        DATABASE_ID,
        'notification_delivery_logs',
        'deliveredAt',
        false,
      );

      // Create indexes
      await databases.createIndex(
        DATABASE_ID,
        'notification_delivery_logs',
        'idx_notification_id',
        'key',
        ['notificationId'],
      );
      await databases.createIndex(DATABASE_ID, 'notification_delivery_logs', 'idx_user_id', 'key', [
        'userId',
      ]);
      await databases.createIndex(DATABASE_ID, 'notification_delivery_logs', 'idx_channel', 'key', [
        'channel',
      ]);
      await databases.createIndex(DATABASE_ID, 'notification_delivery_logs', 'idx_status', 'key', [
        'status',
      ]);

      console.log('✅ Notification delivery logs collection created successfully');
    } catch (error) {
      if (error.code === 409) {
        console.log('⚠️ Notification delivery logs collection already exists');
      } else {
        throw error;
      }
    }

    console.log('🎉 All notification collections setup completed successfully!');

    // Create some default notification templates
    await createDefaultTemplates();
  } catch (error) {
    console.error('❌ Error setting up notification collections:', error);
    process.exit(1);
  }
}

async function createDefaultTemplates() {
  try {
    console.log('📝 Creating default notification templates...');

    const defaultTemplates = [
      {
        templateName: 'Lead Assignment',
        type: 'lead_assigned',
        subject: 'New Lead Assigned: {{leadName}}',
        body: 'You have been assigned a new lead: {{leadName}}. Please review and take action.',
        channels: ['in_app', 'email'],
        variables: ['leadName'],
        isActive: true,
      },
      {
        templateName: 'Lead Update',
        type: 'lead_updated',
        subject: 'Lead Updated: {{leadName}}',
        body: 'The lead {{leadName}} has been updated. Check the latest changes.',
        channels: ['in_app', 'email'],
        variables: ['leadName'],
        isActive: true,
      },
      {
        templateName: 'Lead Completed',
        type: 'lead_completed',
        subject: 'Lead Completed: {{leadName}}',
        body: 'Congratulations! The lead {{leadName}} has been successfully completed.',
        channels: ['in_app', 'email'],
        variables: ['leadName'],
        isActive: true,
      },
      {
        templateName: 'Payment Received',
        type: 'payment_received',
        subject: 'Payment Received: ${{amount}}',
        body: 'Payment of ${{amount}} has been received for {{description}}.',
        channels: ['in_app', 'email', 'sms'],
        variables: ['amount', 'description'],
        isActive: true,
      },
      {
        templateName: 'Task Due Reminder',
        type: 'task_due',
        subject: 'Task Due Soon: {{taskName}}',
        body: 'Your task "{{taskName}}" is due on {{dueDate}}. Please complete it soon.',
        channels: ['in_app', 'email', 'push'],
        variables: ['taskName', 'dueDate'],
        isActive: true,
      },
      {
        templateName: 'System Announcement',
        type: 'announcement',
        subject: 'System Announcement: {{title}}',
        body: '{{message}}',
        channels: ['in_app', 'email'],
        variables: ['title', 'message'],
        isActive: true,
      },
    ];

    for (const template of defaultTemplates) {
      try {
        await databases.createDocument(DATABASE_ID, 'notification_templates', 'unique()', template);
      } catch (error) {
        if (error.code !== 409) {
          console.error(`Error creating template ${template.templateName}:`, error);
        }
      }
    }

    console.log('✅ Default templates created successfully');
  } catch (error) {
    console.error('❌ Error creating default templates:', error);
  }
}

// Run the setup
setupNotificationCollections();
