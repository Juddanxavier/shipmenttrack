'use client';

import { Button } from '@/components/ui/button';
import { account } from '@/config/appwrite.config';

export function OAuthButtons() {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const success = `${origin}/auth/success`;
  const failure = `${origin}/auth/failure`;

  const startOAuth = async (provider: 'google' | 'github') => {
    try {
      await account.createOAuth2Session(provider as any, success, failure);
    } catch (error) {
      console.error('❌ OAuth error:', error);
      // Check if it's a "user exists" error
      if (error instanceof Error && error.message.includes('user exists')) {
        console.error('🚨 User already exists error detected. This might be due to:');
        console.error('   1. User already has an account with this email');
        console.error('   2. OAuth provider configuration issue');
        console.error('   3. Team assignment conflict');

        // Try to handle the "user exists" case by redirecting to success page
        // This assumes the user might already be logged in

        window.location.href = success;
      }
    }
    // Appwrite will manage the session cookie; /auth/success will handle redirect
  };

  return (
    <div className="grid grid-cols-1 gap-2">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => startOAuth('google')}
      >
        Continue with Google
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => startOAuth('github')}
      >
        Continue with GitHub
      </Button>
    </div>
  );
}
