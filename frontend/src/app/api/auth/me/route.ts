import { NextRequest, NextResponse } from 'next/server';

import { serverDatabases, serverUsers, serverTeams } from '@/config/appwrite.server';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const USERS_COLLECTION = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID ?? 'users';
const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
const PROJECT_ID = process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

export const runtime = 'nodejs';

function needsOnboarding(prefs: any, doc: any) {
  const country = prefs?.country ?? doc?.country;
  const address = prefs?.address ?? doc?.address;

  // Check if address exists and is not empty
  const hasAddress =
    address &&
    // If address is a string (old format), check if it's not empty
    ((typeof address === 'string' && address.trim() !== '') ||
      // If address is an object (new format), check if it has required fields
      (typeof address === 'object' &&
        address.street &&
        address.city &&
        address.state &&
        address.postalCode));

  return !country || !hasAddress;
}

async function getUserTeams(userId: string) {
  try {
    console.log('🔍 Fetching teams for user:', userId);

    // Get all teams first
    const teamsResponse = await serverTeams.list();
    console.log('📋 Total teams found:', teamsResponse.total);

    const userTeams = [];

    // For each team, check if the user is a member
    for (const team of teamsResponse.teams) {
      try {
        // Get memberships for this specific team
        const membershipsResponse = await serverTeams.listMemberships(
          team.$id,
          undefined, // queries
          undefined, // search
        );

        // Check if the user is a member of this team
        const userMembership = membershipsResponse.memberships.find(
          (membership: any) => membership.userId === userId,
        );

        if (userMembership) {
          console.log(`✅ User is member of team: ${team.name}`);
          userTeams.push({
            teamId: team.$id,
            teamName: team.name,
            roles: userMembership.roles,
            joined: userMembership.joined,
            confirm: userMembership.confirm,
          });
        }
      } catch (teamError) {
        console.error(`❌ Error checking team ${team.$id}:`, teamError);
      }
    }

    console.log(`✅ User belongs to ${userTeams.length} team(s)`);
    return userTeams;
  } catch (error) {
    console.error('❌ Failed to get user teams:', error);
    return [];
  }
}

export async function GET(req: NextRequest) {
  try {
    if (!ENDPOINT || !PROJECT_ID) throw new Error('Missing Appwrite config');

    const cookie = req.headers.get('cookie') ?? '';
    console.log('🍪 Received cookies:', cookie);

    // Log all cookies for debugging
    const allCookies = req.cookies.getAll();
    console.log(
      '🍪 All cookies:',
      allCookies.map((c) => ({ name: c.name, value: c.value ? '***' : 'empty' })),
    );

    console.log('📡 Calling Appwrite account endpoint...');
    const accRes = await fetch(`${ENDPOINT}/account`, {
      headers: {
        'X-Appwrite-Project': PROJECT_ID,
        cookie,
      },
      cache: 'no-store',
    });

    console.log('📊 Appwrite account response status:', accRes.status);
    console.log('📊 Appwrite account response headers:', [...accRes.headers.entries()]);

    if (!accRes.ok) {
      const errorText = await accRes.text();
      console.error('❌ Appwrite account call failed:', accRes.status, errorText);

      // Check for specific "user exists" error
      if (errorText.includes('user exists')) {
        console.error('🚨 "User exists" error detected in Appwrite account call. Possible causes:');
        console.error('   1. User already has an account with this email');
        console.error('   2. OAuth provider configuration issue');
        console.error('   3. Team assignment conflict');
        console.error('   4. Session/cookie conflict');
      }

      return NextResponse.json({ authenticated: false, error: errorText });
    }

    const acc = (await accRes.json()) as {
      $id: string;
      email?: string;
      name?: string;
      registration?: string;
      emailVerification?: boolean;
      phoneVerification?: boolean;
      labels?: string[];
    };

    console.log('✅ Appwrite account response:', { userId: acc.$id, email: acc.email });
    const userId = acc.$id;

    // Get user preferences
    let prefs: any = {};
    try {
      prefs = await serverUsers.getPrefs(userId);
    } catch {
      prefs = {};
    }

    // Get user document from database
    let doc: any = null;
    try {
      doc = await serverDatabases.getDocument(DATABASE_ID, USERS_COLLECTION, userId);
    } catch {
      doc = null;
    }

    // Get user teams
    const teams = await getUserTeams(userId);

    const onboarding = needsOnboarding(prefs, doc);

    const response = {
      authenticated: true,
      userId,
      email: acc.email ?? null,
      name: acc.name ?? acc.email ?? null,
      registration: acc.registration ?? null,
      emailVerification: acc.emailVerification ?? false,
      phoneVerification: acc.phoneVerification ?? false,
      labels: acc.labels ?? [],
      preferences: {
        country: prefs.country,
        phone: prefs.phone,
        address: prefs.address,
        avatarUrl: prefs.avatarUrl,
      },
      profile: doc
        ? {
            email: doc.email,
            name: doc.name,
            country: doc.country,
            phone: doc.phone,
            address: doc.address,
            avatar: doc.avatar,
            status: doc.status,
            created_at: doc.created_at,
            updated_at: doc.updated_at,
          }
        : null,
      teams: teams,
      needsOnboarding: onboarding,
      sessionInfo: {
        lastActivity: new Date().toISOString(),
        userAgent: req.headers.get('user-agent') ?? null,
        ip: req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? null,
      },
    };

    console.log('✅ Returning authenticated response for user:', userId);
    return NextResponse.json(response);
  } catch (error) {
    console.error('❌ Auth/me error:', error);
    return NextResponse.json({ authenticated: false });
  }
}
