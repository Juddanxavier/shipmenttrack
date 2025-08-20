import { NextRequest, NextResponse } from 'next/server';
import { ID, Query } from 'node-appwrite';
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

// Helper function to check if user is admin in a specific team
async function checkUserAdminInTeam(
  teamId: string,
  userId: string,
  teamName: string,
): Promise<boolean> {
  try {
    const membershipsResponse = await serverTeams.listMemberships(teamId);
    const userMembership = membershipsResponse.memberships.find(
      (membership: any) => membership.userId === userId,
    );

    if (!userMembership) {
      return false;
    }

    console.log(`🔍 User is member of team: ${teamName} with roles:`, userMembership.roles);
    return Array.isArray(userMembership.roles) && userMembership.roles.includes('admin');
  } catch (teamError) {
    console.error(`❌ Error checking team ${teamId}:`, teamError);
    return false;
  }
}

// Helper function to check if user is admin
async function checkUserIsAdmin(userId: string): Promise<boolean> {
  try {
    const teamsResponse = await serverTeams.list();
    console.log('🔍 Total teams found:', teamsResponse.total);

    for (const team of teamsResponse.teams) {
      const isAdminInTeam = await checkUserAdminInTeam(team.$id, userId, team.name);
      if (isAdminInTeam) {
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('❌ Error checking admin status:', error);
    return false;
  }
}

// GET - List leads for admin
export async function GET(req: NextRequest) {
  try {
    console.log('🔍 GET /api/leads - Starting request');

    const cookie = req.headers.get('cookie') ?? '';
    console.log('🔍 Cookie present:', !!cookie);

    if (!cookie) {
      console.log('🔍 No cookie found, unauthorized access');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from cookie
    let user: any;
    try {
      user = await getUserFromCookie(cookie);
      console.log('🔍 User authenticated:', user.$id);
    } catch (error) {
      console.log('🔍 Authentication failed:', error);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const isAdmin = await checkUserIsAdmin(user.$id);
    console.log('🔍 Is admin:', isAdmin);

    // Only allow admin users to list leads
    if (!isAdmin) {
      console.log('🔍 User is not admin, access denied');
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const queriesParam = searchParams.get('queries');

    let queries: any[] = [];

    if (queriesParam) {
      try {
        const parsedQueries = JSON.parse(queriesParam);
        console.log('🔍 Parsed queries:', parsedQueries);
        // Convert string queries to Query objects if needed
        queries = parsedQueries;
      } catch (error) {
        console.error('❌ Error parsing queries:', error);
        queries = [];
      }
    }

    // Add adminId filter to ensure admins only see their own leads
    // Use Query.equal() for proper query syntax
    queries.push(Query.equal('adminId', user.$id));

    console.log('🔍 Final queries being sent to Appwrite:', queries);
    const leads = await serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, queries);

    return NextResponse.json({
      leads: leads.documents,
      total: leads.total,
    });
  } catch (error) {
    console.error('❌ Error fetching leads:', error);
    console.error('❌ Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        error: 'Failed to fetch leads',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// POST - Create new lead
export async function POST(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') ?? '';

    if (!cookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user: any;
    try {
      user = await getUserFromCookie(cookie);
      console.log('🔍 User authenticated:', user.$id);
    } catch (error) {
      console.log('🔍 Authentication failed:', error);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const isAdmin = await checkUserIsAdmin(user.$id);
    console.log('🔍 Is admin:', isAdmin);

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      customerId,
      destinationCountry,
      weight,
      weightUnit = 'kg',
      description,
    } = body;

    // Validation
    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !customerId ||
      !destinationCountry ||
      !weight
    ) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['kg', 'lbs'].includes(weightUnit)) {
      return NextResponse.json({ error: 'Invalid weight unit' }, { status: 400 });
    }

    const now = new Date().toISOString();

    // Determine origin country based on user's team or default to a reasonable value
    let originCountry = 'India'; // Default fallback
    try {
      // Check if user is in India or Sri Lanka team and set origin accordingly
      const teamsResponse = await serverTeams.list();
      for (const team of teamsResponse.teams) {
        const membership = await serverTeams.listMemberships(team.$id);
        const isMember = membership.memberships.some((m) => m.userId === user.$id);
        if (isMember) {
          if (team.name.includes('India') || team.$id === 'INDIA_ADMIN') {
            originCountry = 'India';
            break;
          } else if (team.name.includes('Sri Lanka') || team.$id === 'SRI_LANKA_ADMIN') {
            originCountry = 'Sri Lanka';
            break;
          }
        }
      }
    } catch (error) {
      console.log('⚠️ Could not determine user team, using default origin country');
    }

    const leadData: Omit<Lead, '$id'> = {
      customerName,
      customerEmail,
      customerPhone,
      customerId, // Store the customer user ID
      originCountry, // Use determined origin country
      destinationCountry,
      weight: parseFloat(weight),
      weightUnit,
      status: 'new',
      description: description ?? '',
      adminId: user.$id, // Use current user as admin
      adminCountry: originCountry, // Use same origin country for admin
      createdAt: now,
      updatedAt: now,
    };

    const newLead = await serverDatabases.createDocument(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      ID.unique(),
      leadData,
    );

    return NextResponse.json({ lead: newLead }, { status: 201 });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 });
  }
}
