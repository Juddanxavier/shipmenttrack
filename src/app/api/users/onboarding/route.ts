/** @format */

import { NextRequest, NextResponse } from 'next/server';

import { ID } from 'node-appwrite';

import {
  serverDatabases,
  serverUsers,
  serverTeams,
} from '@/config/appwrite.server';

export const runtime = 'nodejs';

// Team IDs - you can move these to env variables if needed
const TEAM_IDS = {
  INDIA_CUSTOMER: 'INDIA_CUSTOMER',
  SRI_LANKA_CUSTOMER: 'SRI_LANKA_CUSTOMER',
};

async function assignUserToTeam(userId: string, country: string) {
  try {
    const teamId =
      country.toLowerCase() === 'india'
        ? TEAM_IDS.INDIA_CUSTOMER
        : TEAM_IDS.SRI_LANKA_CUSTOMER;

    // Get user details to get email
    const user = await serverUsers.get(userId);

    // Create team membership using email
    await serverTeams.createMembership(
      teamId,
      user.email,
      ['member'],
      'http://localhost:3000/auth/success'
    );

    console.log(`✅ User ${user.email} assigned to ${teamId} team`);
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
    phone?: string;
    address?: string;
    avatarUrl?: string;
  }
) {
  try {
    const databaseId = process.env.APPWRITE_DATABASE_ID ?? 'kajen';
    const collectionId = process.env.APPWRITE_USERS_COLLECTION_ID ?? 'users';

    const now = new Date().toISOString();
    const docData = {
      email: userData.email,
      name: userData.name,
      phone: userData.phone || '',
      address: userData.address || '',
      avatarUrl: userData.avatarUrl || '',
      created_at: now,
      updated_at: now,
    };

    try {
      // Try to get existing document
      const existingDoc = await serverDatabases.getDocument(
        databaseId,
        collectionId,
        userId
      );

      // Update if exists
      await serverDatabases.updateDocument(
        databaseId,
        collectionId,
        userId,
        docData
      );
      console.log('✅ User document updated');
    } catch (error: any) {
      if (error.code === 404) {
        // Create new document if not found
        await serverDatabases.createDocument(
          databaseId,
          collectionId,
          userId,
          docData
        );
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
    const ENDPOINT =
      process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
    const PROJECT_ID =
      process.env.APPWRITE_PROJECT_ID ??
      process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

    // Get user account
    const accRes = await fetch(ENDPOINT + '/account', {
      headers: { 'X-Appwrite-Project': PROJECT_ID || '', cookie },
      cache: 'no-store',
    });

    if (!accRes.ok) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await accRes.json();
    const userId = user.$id;

    // Get onboarding data
    const { country, phone, address, avatarUrl } = await req.json();

    await savePrefs(userId, { country, phone, address, avatarUrl });
    console.log('✅ User preferences saved');

    await upsertUserDoc(userId, {
      email: user.email,
      name: user.name,
      phone,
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
    const message =
      err instanceof Error ? err.message : 'Failed to save profile';
    console.error('❌ Onboarding error:', err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
