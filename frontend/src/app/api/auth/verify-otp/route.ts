import { NextRequest, NextResponse } from 'next/server';

import { serverAccount } from '@/config/appwrite.server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { method, userId, otp } = await req.json();
    console.log('🔐 OTP verification request:', { method, userId, otp: otp ? '***' : 'missing' });

    if (method !== 'email' || !userId || !otp) {
      console.error('❌ Invalid OTP verification input:', { method, userId, hasOtp: !!otp });
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    console.log('📡 Creating Appwrite session for user:', userId);
    const session = await serverAccount.createSession(userId, otp);
    console.log('✅ Session created successfully:', { sessionId: session.$id });

    // Log session details for debugging
    console.log('🔍 Session details:', {
      sessionId: session.$id,
      userId: session.userId,
      provider: session.provider,
      providerUid: session.providerUid,
      providerAccessToken: session.providerAccessToken ? '***' : null,
      providerRefreshToken: session.providerRefreshToken ? '***' : null,
      ip: session.ip,
      osCode: session.osCode,
      osName: session.osName,
      osVersion: session.osVersion,
      clientType: session.clientType,
      clientCode: session.clientCode,
      clientName: session.clientName,
      clientVersion: session.clientVersion,
      clientEngine: session.clientEngine,
      clientEngineVersion: session.clientEngineVersion,
      deviceName: session.deviceName,
      deviceBrand: session.deviceBrand,
      deviceModel: session.deviceModel,
    });

    // Set the session cookie in the response
    const response = NextResponse.json({ success: true });

    // The Appwrite SDK should automatically set the session cookie
    // But let's also set our own session cookie for backup
    const sessionData = {
      userId,
      sessionId: session.$id,
      secret: session.secret,
    };

    const sessionPayload = Buffer.from(JSON.stringify(sessionData), 'utf-8').toString('base64url');
    response.cookies.set({
      name: 'kajen-session',
      value: sessionPayload,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    console.log('🍪 Session cookie set, redirecting to success page');
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'OTP verification failed';
    console.error('❌ OTP verification error:', err);
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
