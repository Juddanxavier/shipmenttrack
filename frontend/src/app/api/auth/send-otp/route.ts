import { NextRequest, NextResponse } from 'next/server';

import { ID } from 'node-appwrite';

import { serverAccount } from '@/config/appwrite.server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { method, identifier } = await req.json();

    if (method === 'email') {
      if (!identifier || !identifier.includes('@')) {
        return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
      }

      const token = await serverAccount.createEmailToken(ID.unique(), identifier, true);

      return NextResponse.json({
        userId: token.userId,
        phrase: token.phrase ?? null,
        // secret will be empty if not using API key; with server SDK + API key it is available
        secret: token.secret ?? null,
      });
    }

    return NextResponse.json({ error: 'Only email OTP implemented' }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to send OTP';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
