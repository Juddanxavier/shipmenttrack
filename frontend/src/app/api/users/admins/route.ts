import { NextRequest, NextResponse } from 'next/server';
import { serverUsers, serverTeams } from '@/config/appwrite.server';
import { getUserFromCookie, checkUserIsAdmin } from '@/lib/auth';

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

// GET - Get all customer users (filtered by admin country)
export async function GET(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify the requesting user is an admin
    const user = await getUserFromCookie(cookie);
    const isAdmin = await checkUserIsAdmin(user.$id);

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    // Get the requesting admin's country
    const adminCountry = await getAdminCountry(user.$id);

    if (!adminCountry) {
      return NextResponse.json({ error: 'Unable to determine admin country' }, { status: 400 });
    }

    console.log(`🔍 Fetching customer users for country: ${adminCountry}`);

    // Get all users and filter for customers based on team membership
    const allUsers = await serverUsers.list();
    const customerUsers = [];

    // Get customer team memberships based on admin country
    let customerTeamId: string;
    if (adminCountry === 'India') {
      customerTeamId = 'INDIA_CUSTOMER';
    } else if (adminCountry === 'Sri Lanka') {
      customerTeamId = 'SRI_LANKA_CUSTOMER';
    } else {
      return NextResponse.json({ error: 'Invalid admin country' }, { status: 400 });
    }

    // Get customers from the appropriate team
    const customerTeamMembers = await serverTeams.listMemberships(customerTeamId);
    const customerUserIds = customerTeamMembers.memberships.map((member) => member.userId);

    // Filter users to only include those in the customer team
    for (const userDetails of allUsers.users) {
      if (customerUserIds.includes(userDetails.$id)) {
        customerUsers.push({
          userId: userDetails.$id,
          email: userDetails.email,
          name: userDetails.name,
          country: adminCountry, // This is now correct - customers from the admin's country
          createdAt: userDetails.$createdAt,
          status: userDetails.status ? 'active' : 'inactive',
        });
      }
    }

    console.log(`✅ Found ${customerUsers.length} customer users for ${adminCountry}`);

    return NextResponse.json({
      customers: customerUsers,
      total: customerUsers.length,
      adminCountry,
    });
  } catch (error) {
    console.error('Error fetching customer users:', error);
    return NextResponse.json({ error: 'Failed to fetch customer users' }, { status: 500 });
  }
}
