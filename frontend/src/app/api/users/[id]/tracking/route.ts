import { NextRequest, NextResponse } from 'next/server';
import { Query } from 'node-appwrite';
import { serverDatabases, serverUsers, serverTeams } from '@/config/appwrite.server';
import { checkUserIsAdminFromCookie, checkUserIsAdmin, getUserFromCookie } from '@/lib/auth';
import { DATABASE_ID, TRACKING_COLLECTION_ID } from '@/config/appwrite.config';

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

    // Get tracking records for the user
    const userTracking = await serverDatabases.listDocuments(DATABASE_ID, TRACKING_COLLECTION_ID, [
      Query.equal('userId', userId),
      Query.orderDesc('$createdAt'),
      Query.limit(limit),
      Query.offset(offset),
    ]);

    return NextResponse.json({
      tracking: userTracking.documents,
      total: userTracking.total,
    });
  } catch (error) {
    console.error('Error fetching user tracking records:', error);
    return NextResponse.json({ error: 'Failed to fetch user tracking records' }, { status: 500 });
  }
}
