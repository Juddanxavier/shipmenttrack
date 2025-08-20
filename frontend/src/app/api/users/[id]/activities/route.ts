import { NextRequest, NextResponse } from 'next/server';
import { Query } from 'node-appwrite';
import { serverDatabases, serverUsers, serverTeams } from '@/config/appwrite.server';
import { checkUserIsAdminFromCookie, checkUserIsAdmin, getUserFromCookie } from '@/lib/auth';
import { DATABASE_ID, LEADS_COLLECTION_ID, TRACKING_COLLECTION_ID } from '@/config/appwrite.config';

export const runtime = 'nodejs';

// Helper function to get user's admin country
async function getAdminCountry(userId: string): Promise<string | null> {
  try {
    // Check if user is in India or Sri Lanka admin team
    const indiaMembers = await serverTeams.listMemberships('INDIA_ADMIN');
    const sriLankaMembers = await serverTeams.listMemberships('SRI_LANKA_ADMIN');

    const isIndiaAdmin = indiaMembers.memberships.some((member) => member.userId === userId);
    const isSriLankaAdmin = sriLankaMembers.memberships.some((member) => member.userId === userId);

    if (isIndiaAdmin) return 'India';
    if (isSriLankaAdmin) return 'Sri Lanka';

    return null;
  } catch (error) {
    console.error('Error determining admin country:', error);
    return null;
  }
}

// Helper function to check if user is in customer team for specific country
async function isUserInCustomerTeam(userId: string, country: string): Promise<boolean> {
  try {
    const teamId = country === 'India' ? 'INDIA_CUSTOMER' : 'SRI_LANKA_CUSTOMER';
    const teamMembers = await serverTeams.listMemberships(teamId);
    return teamMembers.memberships.some((member) => member.userId === userId);
  } catch (error) {
    console.error('Error checking user team membership:', error);
    return false;
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: userId } = await params;
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') ?? '50');
    const offset = parseInt(searchParams.get('offset') ?? '0');

    // Check if user is authenticated and is an admin
    const cookie = req.headers.get('cookie') ?? '';
    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const requestingUser = await getUserFromCookie(cookie);
    const isAdmin = await checkUserIsAdminFromCookie(cookie);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get requesting admin's country
    const adminCountry = await getAdminCountry(requestingUser.$id);
    if (!adminCountry) {
      return NextResponse.json({ error: 'Unable to determine admin country' }, { status: 400 });
    }

    // Get target user details
    const targetUser = await serverUsers.get(userId);

    // Check if target user is an admin
    const targetIsAdmin = await checkUserIsAdmin(userId);

    if (targetIsAdmin) {
      // For admin users, only allow access if they're from the same country
      const targetAdminCountry = await getAdminCountry(userId);
      if (targetAdminCountry !== adminCountry) {
        return NextResponse.json(
          { error: 'Access denied - Cross-country admin access not allowed' },
          { status: 403 },
        );
      }
    } else {
      // For customer users, check if they're in the admin's customer team
      const isInCorrectTeam = await isUserInCustomerTeam(userId, adminCountry);
      if (!isInCorrectTeam) {
        return NextResponse.json(
          { error: "Access denied - Customer not in admin's country" },
          { status: 403 },
        );
      }
    }

    // Use targetUser instead of fetching again
    const user = targetUser;
    const userIsAdmin = targetIsAdmin;

    const activities = [];

    try {
      // Get user leads and create activities
      if (userIsAdmin) {
        const userLeads = await serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, [
          Query.equal('adminId', userId),
          Query.orderDesc('$createdAt'),
          Query.limit(limit),
        ]);

        userLeads.documents.forEach((lead) => {
          activities.push({
            $id: `lead_${lead.$id}`,
            type: 'lead_created',
            description: `Created lead for ${lead.customerName} (${lead.customerEmail})`,
            timestamp: lead.createdAt,
            metadata: {
              leadId: lead.$id,
              customerName: lead.customerName,
              status: lead.status,
            },
          });

          if (lead.updatedAt !== lead.createdAt) {
            activities.push({
              $id: `lead_update_${lead.$id}`,
              type: 'lead_updated',
              description: `Updated lead for ${lead.customerName}`,
              timestamp: lead.updatedAt,
              metadata: {
                leadId: lead.$id,
                customerName: lead.customerName,
                status: lead.status,
              },
            });
          }
        });
      } else {
        const userLeads = await serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, [
          Query.equal('customerEmail', user.email),
          Query.orderDesc('$createdAt'),
          Query.limit(limit),
        ]);

        userLeads.documents.forEach((lead) => {
          activities.push({
            $id: `lead_${lead.$id}`,
            type: 'lead_created',
            description: `Lead created for ${lead.customerName}`,
            timestamp: lead.createdAt,
            metadata: {
              leadId: lead.$id,
              customerName: lead.customerName,
              status: lead.status,
            },
          });
        });
      }
    } catch (error) {
      console.warn('Failed to get lead activities:', error);
    }

    try {
      // Get user tracking records and create activities
      const userTracking = await serverDatabases.listDocuments(
        DATABASE_ID,
        TRACKING_COLLECTION_ID,
        [Query.equal('userId', userId), Query.orderDesc('$createdAt'), Query.limit(limit)],
      );

      userTracking.documents.forEach((tracking) => {
        activities.push({
          $id: `tracking_${tracking.$id}`,
          type: 'tracking_added',
          description: `Added tracking for ${tracking.trackingNumber} (${tracking.carrier.toUpperCase()})`,
          timestamp: tracking.createdAt,
          metadata: {
            trackingId: tracking.$id,
            trackingNumber: tracking.trackingNumber,
            carrier: tracking.carrier,
            status: tracking.status,
          },
        });
      });
    } catch (error) {
      console.warn('Failed to get tracking activities:', error);
    }

    // Sort activities by timestamp (most recent first)
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Apply pagination
    const paginatedActivities = activities.slice(offset, offset + limit);

    return NextResponse.json({
      activities: paginatedActivities,
      total: activities.length,
    });
  } catch (error) {
    console.error('Error fetching user activities:', error);
    return NextResponse.json({ error: 'Failed to fetch user activities' }, { status: 500 });
  }
}
