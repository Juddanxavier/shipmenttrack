export function detectCountryFromHost(hostname: string): 'india' | 'srilanka' {
  if (!hostname) return 'india';

  if (hostname.includes('brandsrilanka.com')) return 'srilanka';
  if (hostname.includes('localhost')) return 'india'; // fallback for dev

  return 'india'; // default
}
