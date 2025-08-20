import { NextRequest, NextResponse } from 'next/server';
import { serverDatabases } from '@/config/appwrite.server';

export const runtime = 'nodejs';

// GET /api/users/find-by-email - Find user by email
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    console.log('🔍 Finding user by email:', email);

    try {
      // Search for user by email in the users collection
      const response = await serverDatabases.listDocuments('appshipment_db', 'users', []);

      // Filter on the server side
      const user = response.documents.find((doc: any) => doc.email === email);

      if (user) {
        console.log('✅ Found user:', user.$id);
        return NextResponse.json({
          userId: user.$id,
          email: user.email,
          name: user.name,
        });
      } else {
        console.log('ℹ️ No user found with email:', email);
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
    } catch (error) {
      console.error('❌ Error finding user:', error);
      return NextResponse.json({ error: 'Failed to find user', details: error }, { status: 500 });
    }
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return NextResponse.json({ error: 'Failed to find user' }, { status: 500 });
  }
}
