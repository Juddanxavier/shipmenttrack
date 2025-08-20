import { cookies } from 'next/headers';

export const setSessionCookie = async (session: { secret: string }, userId: string) => {
  const payload = Buffer.from(JSON.stringify({ userId, secret: session.secret }), 'utf-8').toString(
    'base64url',
  );
  const jar = await cookies();
  jar.set({
    name: 'kajen-session',
    value: payload,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  });
};

export const clearSessionCookie = async () => {
  const jar = await cookies();
  jar.set({
    name: 'kajen-session',
    value: '',
    maxAge: 0,
    path: '/',
  });
};
