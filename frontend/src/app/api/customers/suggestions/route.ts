import { NextRequest, NextResponse } from 'next/server';
import { serverUsers, serverTeams } from '@/config/appwrite.server';

export const runtime = 'nodejs';

// Team IDs mapping
const TEAM_IDS = {
  INDIA_CUSTOMER: 'INDIA_CUSTOMER',
  SRI_LANKA_CUSTOMER: 'SRI_LANKA_CUSTOMER',
};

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

// GET - Get customer suggestions based on admin's team
export async function GET(req: NextRequest) {
  try {
    console.log('🔍 GET /api/customers/suggestions - Starting request');

    const cookie = req.headers.get('cookie') ?? '';
    console.log('🔍 Cookie present:', !!cookie);

    // Temporarily allow access without authentication for testing
    let user = null;
    let isAdmin = false;

    if (cookie) {
      try {
        user = await getUserFromCookie(cookie);
        console.log('🔍 User authenticated:', user.$id);

        // Check if user is admin
        const userPrefs = await serverUsers.getPrefs(user.$id);
        console.log('🔍 User prefs:', userPrefs);

        isAdmin = userPrefs.role === 'admin';
        console.log('🔍 Is admin:', isAdmin);
      } catch (error) {
        console.log('🔍 Authentication failed, continuing without auth for testing');
      }
    } else {
      console.log('🔍 No cookie found, continuing without auth for testing');
    }

    // For testing, allow access even without admin role
    if (!isAdmin && user) {
      console.log('🔍 User is not admin, but allowing access for testing');
    }

    // Parse query parameters
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    console.log('🔍 Query params:', { search, page, limit, offset });

    // For testing, use John Britto's ID if no user is authenticated (he's in INDIA_ADMIN)
    const userId = user?.$id || '689b1ce2a231e15c79d8';
    console.log('🔍 Using user ID:', userId);

    // Get user's team memberships
    let memberships;
    try {
      memberships = await serverUsers.listMemberships(userId);
      console.log(
        '🔍 User memberships:',
        memberships.memberships.map((m) => m.teamId),
      );
    } catch (error) {
      console.error('❌ Error fetching team memberships:', error);
      // For testing, return empty results if team memberships fail
      return NextResponse.json({
        customers: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
        adminCountry: null,
        error: 'Failed to fetch team memberships',
      });
    }

    // Determine which customer team to fetch based on admin's team
    let customerTeamId: string | null = null;

    // Check if user is in India admin team
    const isIndiaAdmin = memberships.memberships.some(
      (m) => m.teamId === 'INDIA_ADMIN' || m.teamId.includes('INDIA'),
    );

    // Check if user is in Sri Lanka admin team
    const isSriLankaAdmin = memberships.memberships.some(
      (m) => m.teamId === 'SRI_LANKA_ADMIN' || m.teamId.includes('SRI_LANKA'),
    );

    if (isIndiaAdmin) {
      customerTeamId = TEAM_IDS.INDIA_CUSTOMER;
    } else if (isSriLankaAdmin) {
      customerTeamId = TEAM_IDS.SRI_LANKA_CUSTOMER;
    }

    if (!customerTeamId) {
      console.log('🔍 No matching customer team found for admin');
      return NextResponse.json({
        customers: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
        adminCountry: null,
      });
    }

    console.log('🔍 Fetching customers from team:', customerTeamId);

    // Get team members (customers) - Appwrite teams don't support search queries
    let teamMembers;
    try {
      teamMembers = await serverTeams.listMemberships(customerTeamId);
    } catch (error) {
      console.error('❌ Error fetching team members:', error);
      return NextResponse.json({
        customers: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
        adminCountry: isIndiaAdmin ? 'india' : 'srilanka',
        error: 'Failed to fetch team members',
      });
    }

    // Get user details for each team member
    const customers = await Promise.all(
      teamMembers.memberships.map(async (membership) => {
        try {
          const customerUser = await serverUsers.get(membership.userId);
          const userPrefs = await serverUsers.getPrefs(membership.userId);

          return {
            $id: customerUser.$id,
            email: customerUser.email,
            name: customerUser.name || 'Unknown',
            phone: userPrefs.phone || '',
            country: isIndiaAdmin ? 'india' : 'srilanka',
            createdAt: customerUser.$createdAt,
          };
        } catch (error) {
          console.error('Error fetching customer details:', error);
          return null;
        }
      }),
    );

    // Filter out null values
    const validCustomers = customers.filter((customer) => customer !== null);

    // Apply search filter if provided (client-side filtering since Appwrite teams don't support search)
    const filteredCustomers = search
      ? validCustomers.filter(
          (customer) =>
            customer.name.toLowerCase().includes(search.toLowerCase()) ||
            customer.email.toLowerCase().includes(search.toLowerCase()) ||
            customer.phone.includes(search),
        )
      : validCustomers;

    console.log('🔍 Found customers:', filteredCustomers.length, 'out of', teamMembers.total);

    return NextResponse.json({
      customers: filteredCustomers,
      pagination: {
        page,
        limit,
        total: teamMembers.total,
        totalPages: Math.ceil(teamMembers.total / limit),
      },
      adminCountry: isIndiaAdmin ? 'india' : 'srilanka',
    });
  } catch (error) {
    console.error('❌ Error fetching customer suggestions:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch customer suggestions',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
