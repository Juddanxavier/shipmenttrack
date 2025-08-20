import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { Toaster } from '@/components/ui/sonner';
import { DomainProvider } from '@/context/domain-context';

import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AppShipment - Multi-Domain Business Solutions',
  description:
    'AppShipment provides comprehensive logistics, e-commerce, and business solutions across multiple regions.',
  keywords: ['logistics', 'e-commerce', 'business solutions', 'shipping', 'multi-domain'],
  authors: [{ name: 'AppShipment Team' }],
  creator: 'AppShipment',
  publisher: 'AppShipment',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://appshipment.com',
    title: 'AppShipment - Multi-Domain Business Solutions',
    description:
      'AppShipment provides comprehensive logistics, e-commerce, and business solutions across multiple regions.',
    siteName: 'AppShipment',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AppShipment - Multi-Domain Business Solutions',
    description:
      'AppShipment provides comprehensive logistics, e-commerce, and business solutions across multiple regions.',
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FF6B35" />
        {process.env.NODE_ENV === 'development' && (
          <meta
            httpEquiv="Content-Security-Policy"
            content="default-src 'self'; connect-src 'self' http://localhost:* https://api.appwrite.io https://www.google-analytics.com ws://localhost:* wss://localhost:*; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
          />
        )}
      </head>
      <body className={inter.className}>
        <DomainProvider>
          {children}
          <Toaster />
        </DomainProvider>
      </body>
    </html>
  );
}
