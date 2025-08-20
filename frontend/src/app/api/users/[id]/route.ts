import { NextRequest, NextResponse } from 'next/server';
import { serverUsers, serverTeams } from '@/config/appwrite.server';
import { cascadeDeleteUser } from '@/lib/user-management';
import { checkUserIsAdminFromCookie, checkUserIsAdmin, getUserFromCookie } from '@/lib/auth';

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

// GET - Get user details
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: userId } = await params;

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
    const user = await serverUsers.get(userId);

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

    // Get user's team memberships
    const userTeams = await serverUsers.listMemberships(userId);

    // Format team memberships
    const teamMemberships = userTeams.memberships.map((membership) => ({
      $id: membership.$id,
      teamId: membership.teamId,
      roles: membership.roles,
      joined: membership.joined,
    }));

    // Return user details with team memberships
    return NextResponse.json({
      $id: user.$id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      status: user.status,
      registration: user.registration,
      emailVerification: user.emailVerification,
      phoneVerification: user.phoneVerification,
      teamMemberships,
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    return NextResponse.json({ error: 'Failed to fetch user details' }, { status: 500 });
  }
}

// DELETE - Delete user with cascade deletion
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: userId } = await params;

    // Check if user is authenticated and is an admin
    const cookie = req.headers.get('cookie') ?? '';
    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = await checkUserIsAdminFromCookie(cookie);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Prevent self-deletion
    const currentUser = await serverUsers.get(cookie);
    if (currentUser.$id === userId) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
    }

    // Check if target user is an admin (prevent admin deletion)
    const targetUser = await serverUsers.get(userId);
    const targetIsAdmin = await checkUserIsAdmin(userId);
    if (targetIsAdmin) {
      return NextResponse.json({ error: 'Cannot delete admin users' }, { status: 400 });
    }

    // Perform cascade deletion
    const deletionSummary = await cascadeDeleteUser(userId);

    if (deletionSummary.success) {
      return NextResponse.json({
        message: 'User deleted successfully',
        summary: deletionSummary,
      });
    } else {
      return NextResponse.json(
        {
          error: 'Failed to delete user',
          summary: deletionSummary,
        },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete user',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
