import { NextRequest, NextResponse } from 'next/server';

import { ID } from 'node-appwrite';

import { serverDatabases, serverUsers, serverTeams } from '@/config/appwrite.server';

export const runtime = 'nodejs';

// Team IDs - you can move these to env variables if needed
const TEAM_IDS = {
  INDIA_CUSTOMER: 'INDIA_CUSTOMER',
  SRI_LANKA_CUSTOMER: 'SRI_LANKA_CUSTOMER',
};

async function assignUserToTeam(userId: string, country: string) {
  try {
    const teamId =
      country.toLowerCase() === 'india' ? TEAM_IDS.INDIA_CUSTOMER : TEAM_IDS.SRI_LANKA_CUSTOMER;

    // Get user details to get email
    const user = await serverUsers.get(userId);

    // Use direct API call to bypass TypeScript issues with SDK
    const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
    const PROJECT_ID =
      process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
    const API_KEY = process.env.APPWRITE_API_KEY;

    const response = await fetch(`${ENDPOINT}/teams/${teamId}/memberships`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Appwrite-Project': PROJECT_ID ?? '',
        'X-Appwrite-Key': API_KEY ?? '',
      },
      body: JSON.stringify({
        email: user.email,
        roles: ['customer'], // Changed from 'member' to 'customer'
        url: 'http://localhost:3000/auth/success',
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log(`✅ User ${user.email} assigned to ${teamId} team:`, result.$id);
    } else {
      const error = await response.text();
      console.error(`❌ Failed to assign user to ${teamId} team:`, error);
    }
  } catch (error) {
    console.error('❌ Failed to assign user to team:', error);
    // Don't throw error - team assignment is optional
  }
}

async function savePrefs(userId: string, prefs: Record<string, any>) {
  try {
    await serverUsers.updatePrefs(userId, prefs);
  } catch (error) {
    console.error('Failed to save prefs:', error);
    throw error;
  }
}

async function upsertUserDoc(
  userId: string,
  userData: {
    email: string;
    name: string;
    country: string;
    phone?: string;
    address?: {
      street: string;
      city: string;
      state: string;
      postalCode: string;
    };
    avatarUrl?: string;
  },
) {
  try {
    const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
    const collectionId = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID ?? 'users';

    const now = new Date().toISOString();

    // Format address as a string for database storage
    const addressString = userData.address
      ? `${userData.address.street}, ${userData.address.city}, ${userData.address.state} ${userData.address.postalCode}`
      : '';

    const docData = {
      email: userData.email,
      name: userData.name,
      country: userData.country,
      phone: userData.phone ?? '',
      address: addressString,
      avatar: userData.avatarUrl ?? '', // Database expects 'avatar' not 'avatarUrl'
      status: 'active',
      created_at: now,
      updated_at: now,
    };

    console.log('📝 Document data being saved:', docData);

    try {
      // Try to get existing document
      const existingDoc = await serverDatabases.getDocument(databaseId, collectionId, userId);

      // Update if exists
      await serverDatabases.updateDocument(databaseId, collectionId, userId, docData);
      console.log('✅ User document updated');
    } catch (error: any) {
      if (error.code === 404) {
        // Create new document if not found
        await serverDatabases.createDocument(databaseId, collectionId, userId, docData);
        console.log('✅ User document created');
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('Failed to upsert user document:', error);
    throw error;
  }
}

export async function POST(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') ?? '';
    const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
    const PROJECT_ID =
      process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

    // Get user account
    const accRes = await fetch(ENDPOINT + '/account', {
      headers: { 'X-Appwrite-Project': PROJECT_ID ?? '', cookie },
      cache: 'no-store',
    });

    if (!accRes.ok) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await accRes.json();
    const userId = user.$id;

    // Get onboarding data
    const { country, countryCode, phone, address, avatarUrl } = await req.json();

    console.log('📥 Received onboarding data:', {
      country,
      countryCode,
      phone,
      address,
      avatarUrl,
    });

    // Validate phone number uniqueness
    if (phone) {
      const fullPhone = `${countryCode}${phone}`;
      const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
      const collectionId = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID ?? 'users';

      try {
        const existingUsers = await serverDatabases.listDocuments(databaseId, collectionId, [
          `phone=${fullPhone}`,
        ]);

        if (existingUsers.documents.length > 0) {
          return NextResponse.json({ error: 'Phone number already registered' }, { status: 400 });
        }
      } catch (error) {
        console.error('Error checking phone uniqueness:', error);
      }
    }

    // Save preferences with structured data
    const prefsData = {
      country,
      countryCode,
      phone: phone ? `${countryCode}${phone}` : '',
      address: address ? JSON.stringify(address) : '',
      avatarUrl,
    };

    await savePrefs(userId, prefsData);
    console.log('✅ User preferences saved');

    await upsertUserDoc(userId, {
      email: user.email,
      name: user.name,
      country,
      phone: phone ? `${countryCode}${phone}` : '',
      address,
      avatarUrl,
    });
    console.log('✅ User document saved to database');

    // Assign user to team based on country
    if (country) {
      await assignUserToTeam(userId, country);
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save profile';
    console.error('❌ Onboarding error:', err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
