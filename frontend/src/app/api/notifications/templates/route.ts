import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications';
import { serverDatabases } from '@/config/appwrite.server';
import { NotificationType, DeliveryChannel } from '@/types/notification';

const DATABASE_ID = 'appshipment';
const NOTIFICATION_TEMPLATES_COLLECTION_ID = 'notification_templates';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get('id');

    if (templateId) {
      // Get specific template
      const template = await serverDatabases.getDocument(
        DATABASE_ID,
        NOTIFICATION_TEMPLATES_COLLECTION_ID,
        templateId,
      );
      return NextResponse.json({ template });
    } else {
      // Get all templates
      const templates = await notificationService.getNotificationTemplates();
      return NextResponse.json({ templates });
    }
  } catch (error) {
    console.error('Error fetching notification templates:', error);
    return NextResponse.json({ error: 'Failed to fetch notification templates' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      type,
      subject,
      body: templateBody,
      channels = [DeliveryChannel.IN_APP],
      variables = [],
      isActive = true,
    } = body;

    if (!name || !type || !subject || !templateBody) {
      return NextResponse.json(
        { error: 'Name, type, subject, and body are required' },
        { status: 400 },
      );
    }

    const template = await serverDatabases.createDocument(
      DATABASE_ID,
      NOTIFICATION_TEMPLATES_COLLECTION_ID,
      'unique()',
      {
        name,
        type,
        subject,
        body: templateBody,
        channels,
        variables,
        isActive,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    );

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('Error creating notification template:', error);
    return NextResponse.json({ error: 'Failed to create notification template' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      templateId,
      name,
      type,
      subject,
      body: templateBody,
      channels,
      variables,
      isActive,
    } = body;

    if (!templateId) {
      return NextResponse.json({ error: 'Template ID is required' }, { status: 400 });
    }

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (name !== undefined) updateData.name = name;
    if (type !== undefined) updateData.type = type;
    if (subject !== undefined) updateData.subject = subject;
    if (templateBody !== undefined) updateData.body = templateBody;
    if (channels !== undefined) updateData.channels = channels;
    if (variables !== undefined) updateData.variables = variables;
    if (isActive !== undefined) updateData.isActive = isActive;

    const template = await serverDatabases.updateDocument(
      DATABASE_ID,
      NOTIFICATION_TEMPLATES_COLLECTION_ID,
      templateId,
      updateData,
    );

    return NextResponse.json({ template });
  } catch (error) {
    console.error('Error updating notification template:', error);
    return NextResponse.json({ error: 'Failed to update notification template' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get('id');

    if (!templateId) {
      return NextResponse.json({ error: 'Template ID is required' }, { status: 400 });
    }

    await serverDatabases.deleteDocument(
      DATABASE_ID,
      NOTIFICATION_TEMPLATES_COLLECTION_ID,
      templateId,
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting notification template:', error);
    return NextResponse.json({ error: 'Failed to delete notification template' }, { status: 500 });
  }
}
