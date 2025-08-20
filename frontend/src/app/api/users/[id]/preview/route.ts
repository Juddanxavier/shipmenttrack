import { NextRequest, NextResponse } from 'next/server';
import { getUserFromCookie, checkUserIsAdmin } from '@/lib/auth';
import { getUserDeletionPreview } from '@/lib/user-management';
import { serverTeams } from '@/config/appwrite.server';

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

export const runtime = 'nodejs';

/**
 * GET /api/users/[id]/preview
 * Get a preview of what data will be deleted when a user is deleted
 */
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id: userId } = params;
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify the requesting user is an admin
    const requestingUser = await getUserFromCookie(cookie);
    const isAdmin = await checkUserIsAdmin(requestingUser.$id);

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    // Get the requesting admin's country
    const requestingAdminCountry = await getAdminCountry(requestingUser.$id);

    if (!requestingAdminCountry) {
      return NextResponse.json({ error: 'Unable to determine admin country' }, { status: 400 });
    }

    // Check if the target user is an admin (we don't want to allow deletion of admin users)
    const isTargetUserAdmin = await checkUserIsAdmin(userId);

    if (isTargetUserAdmin) {
      return NextResponse.json(
        { error: 'Cannot preview deletion for admin users' },
        { status: 403 },
      );
    }

    // Get deletion preview
    const preview = await getUserDeletionPreview(userId);

    return NextResponse.json({
      success: true,
      preview,
      message: 'This is a preview of data that will be deleted. No data has been deleted yet.',
    });
  } catch (error) {
    console.error('❌ Error getting user deletion preview:', error);
    return NextResponse.json(
      {
        error: 'Failed to get deletion preview',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
