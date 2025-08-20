import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') ?? '';
    const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
    const PROJECT_ID =
      process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

    if (!ENDPOINT || !PROJECT_ID) {
      throw new Error('Missing Appwrite configuration');
    }

    // Call Appwrite's logout endpoint to invalidate the session
    const logoutRes = await fetch(`${ENDPOINT}/account/sessions/current`, {
      method: 'DELETE',
      headers: {
        'X-Appwrite-Project': PROJECT_ID,
        cookie,
      },
    });

    console.log('Appwrite logout response:', logoutRes.status);

    // Clear our session cookie
    const res = NextResponse.json({ success: true });
    res.cookies.set({
      name: 'kajen-session',
      value: '',
      maxAge: 0,
      path: '/',
      expires: new Date(0),
    });

    // Also clear any Appwrite cookies by setting them to expire
    res.cookies.set({
      name: 'a_session_' + PROJECT_ID,
      value: '',
      maxAge: 0,
      path: '/',
      expires: new Date(0),
    });

    return res;
  } catch (error) {
    console.error('Sign out error:', error);

    // Even if Appwrite logout fails, clear our cookies
    const res = NextResponse.json({ success: false, error: 'Failed to sign out' });
    res.cookies.set({
      name: 'kajen-session',
      value: '',
      maxAge: 0,
      path: '/',
      expires: new Date(0),
    });

    return res;
  }
}
