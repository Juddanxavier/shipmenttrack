import { NextRequest, NextResponse } from 'next/server';

import { serverDatabases, serverUsers } from '@/config/appwrite.server';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const USERS_COLLECTION = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID ?? 'users';

export const runtime = 'nodejs';

function readSession(req: NextRequest): { userId: string } | null {
  const raw = req.cookies.get('kajen-session')?.value;
  if (!raw) return null;
  try {
    const json = Buffer.from(raw, 'base64url').toString('utf-8');
    const obj = JSON.parse(json) as { userId?: string };
    if (!obj.userId) return null;
    return { userId: obj.userId };
  } catch {
    return null;
  }
}

function needsOnboarding(prefs: any, doc: any) {
  const country = prefs?.country ?? doc?.country;
  const address = prefs?.address ?? doc?.address;
  return !country || !address;
}

export async function GET(req: NextRequest) {
  try {
    const session = readSession(req);
    if (!session) {
      // No known session in our cookie; default to dashboard
      return NextResponse.json({ next: '/dashboard' });
    }

    let prefs: any = {};
    try {
      prefs = await serverUsers.getPrefs(session.userId);
    } catch {
      prefs = {};
    }

    let doc: any = null;
    try {
      doc = await serverDatabases.getDocument(DATABASE_ID, USERS_COLLECTION, session.userId);
    } catch {
      doc = null;
    }

    if (needsOnboarding(prefs, doc)) {
      return NextResponse.json({ next: '/auth/onboarding' });
    }

    return NextResponse.json({ next: '/dashboard' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to resolve next route';
    return NextResponse.json({ error: message, next: '/dashboard' }, { status: 200 });
  }
}
