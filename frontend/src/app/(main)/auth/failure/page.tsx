import Link from 'next/link';

export default function AuthFailure() {
  return (
    <div className="space-y-3 text-center">
      <div className="text-destructive">OAuth sign-in failed</div>
      <Link href="/auth/v2/login" className="text-sm underline">
        Back to login
      </Link>
    </div>
  );
}
