import { redirect } from 'next/navigation';

export default function RootPage() {
  // Get the default domain from environment variable
  const defaultDomain = process.env.NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG ?? 'india';

  // Redirect to the default domain
  redirect(`/${defaultDomain}`);
}
