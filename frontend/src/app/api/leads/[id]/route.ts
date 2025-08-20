import { NextRequest, NextResponse } from 'next/server';
import { serverDatabases, serverUsers, serverTeams } from '@/config/appwrite.server';
import { LEAD_STATUSES, type LeadStatus, type Lead } from '@/lib/leads';

export const runtime = 'nodejs';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
const LEADS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID ?? 'leads';

// Helper function to get user from cookie
async function getUserFromCookie(cookie: string) {
  const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
  const PROJECT_ID = process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

  const accRes = await fetch(ENDPOINT + '/account', {
    headers: { 'X-Appwrite-Project': PROJECT_ID ?? '', cookie },
    cache: 'no-store',
  });

  if (!accRes.ok) {
    throw new Error('Unauthorized');
  }

  return await accRes.json();
}

// Helper function to check if user is admin
async function checkUserIsAdmin(userId: string): Promise<boolean> {
  try {
    const teamsResponse = await serverTeams.list();

    for (const team of teamsResponse.teams) {
      try {
        const membershipsResponse = await serverTeams.listMemberships(team.$id);
        const userMembership = membershipsResponse.memberships.find(
          (membership: any) => membership.userId === userId,
        );

        if (
          userMembership &&
          Array.isArray(userMembership.roles) &&
          userMembership.roles.includes('admin')
        ) {
          return true;
        }
      } catch (teamError) {
        console.error(`Error checking team ${team.$id}:`, teamError);
      }
    }

    return false;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}

// GET - Get single lead
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getUserFromCookie(cookie);

    // Check if user is admin
    const isAdmin = await checkUserIsAdmin(user.$id);

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    const lead = await serverDatabases.getDocument(DATABASE_ID, LEADS_COLLECTION_ID, id);

    // Check if lead belongs to this admin
    if (lead.adminId !== user.$id) {
      return NextResponse.json({ error: 'Unauthorized - Lead not found' }, { status: 404 });
    }

    return NextResponse.json({ lead });
  } catch (error: any) {
    if (error.code === 404) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    console.error('Error fetching lead:', error);
    return NextResponse.json({ error: 'Failed to fetch lead' }, { status: 500 });
  }
}

// PUT - Update lead
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getUserFromCookie(cookie);

    // Check if user is admin
    const isAdmin = await checkUserIsAdmin(user.$id);

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    // Get existing lead to check ownership
    let existingLead;
    try {
      existingLead = await serverDatabases.getDocument(DATABASE_ID, LEADS_COLLECTION_ID, id);
    } catch (error: any) {
      if (error.code === 404) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
      }
      throw error;
    }

    if (existingLead.adminId !== user.$id) {
      return NextResponse.json({ error: 'Unauthorized - Lead not found' }, { status: 404 });
    }

    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      originCountry,
      destinationCountry,
      weight,
      weightUnit,
      status,
      description,
    } = body;

    // Validation
    if (status && !LEAD_STATUSES.includes(status as LeadStatus)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    if (weightUnit && !['kg', 'lbs'].includes(weightUnit)) {
      return NextResponse.json({ error: 'Invalid weight unit' }, { status: 400 });
    }

    const updateData: Omit<Partial<Lead>, '$id'> = {
      updatedAt: new Date().toISOString(),
    };

    // Only update fields that are provided
    if (customerName !== undefined) updateData.customerName = customerName;
    if (customerEmail !== undefined) updateData.customerEmail = customerEmail;
    if (customerPhone !== undefined) updateData.customerPhone = customerPhone;
    if (originCountry !== undefined) updateData.originCountry = originCountry;
    if (destinationCountry !== undefined) updateData.destinationCountry = destinationCountry;
    if (weight !== undefined) updateData.weight = parseFloat(weight);
    if (weightUnit !== undefined) updateData.weightUnit = weightUnit;
    if (status !== undefined) updateData.status = status;
    if (description !== undefined) updateData.description = description;

    const updatedLead = await serverDatabases.updateDocument(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      id,
      updateData,
    );

    // Send notification to the assigned admin if status changed
    if (status && status !== existingLead.status) {
      try {
        await fetch('/api/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: existingLead.adminId,
            title: 'Lead Status Updated',
            message: `Lead for ${existingLead.customerName} status changed from ${existingLead.status} to ${status}`,
            type: 'lead',
            priority: status === 'failed' ? 'high' : 'medium',
            data: {
              leadId: id,
              customerName: existingLead.customerName,
              oldStatus: existingLead.status,
              newStatus: status,
              updatedBy: user.$id,
            },
          }),
        });
        console.log('✅ Status change notification sent to admin:', existingLead.adminId);
      } catch (error) {
        console.error('❌ Failed to send status change notification:', error);
        // Don't fail the update if notification fails
      }
    }

    return NextResponse.json({ lead: updatedLead });
  } catch (error: any) {
    if (error.code === 404) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    console.error('Error updating lead:', error);
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 });
  }
}

// DELETE - Delete lead
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getUserFromCookie(cookie);

    // Check if user is admin
    const isAdmin = await checkUserIsAdmin(user.$id);

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    // Get existing lead to check ownership
    let existingLead;
    try {
      existingLead = await serverDatabases.getDocument(DATABASE_ID, LEADS_COLLECTION_ID, id);
    } catch (error: any) {
      if (error.code === 404) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
      }
      throw error;
    }

    if (existingLead.adminId !== user.$id) {
      return NextResponse.json({ error: 'Unauthorized - Lead not found' }, { status: 404 });
    }

    await serverDatabases.deleteDocument(DATABASE_ID, LEADS_COLLECTION_ID, id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.code === 404) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    console.error('Error deleting lead:', error);
    return NextResponse.json({ error: 'Failed to delete lead' }, { status: 500 });
  }
}
