/* eslint-disable complexity */
import { NextRequest, NextResponse } from 'next/server';

const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
const PROJECT_ID = process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

function isPublicPath(pathname: string): boolean {
  if (
    pathname === '/' ||
    pathname.startsWith('/auth/v2/login') ||
    pathname.startsWith('/auth/success') ||
    pathname.startsWith('/auth/onboarding') ||
    pathname.startsWith('/unauthorized') ||
    pathname.startsWith('/debug') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/assets')
  ) {
    return true;
  }
  return false;
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function isDashboardPath(pathname: string): boolean {
  return pathname === '/dashboard' || pathname.startsWith('/dashboard/');
}

function buildLoginRedirectUrl(req: NextRequest): URL {
  const url = req.nextUrl.clone();
  const loginUrl = new URL('/auth/v2/login', url.origin);
  const next = url.pathname + (url.search ?? '');
  loginUrl.searchParams.set('next', next);
  return loginUrl;
}

async function checkAuthentication(
  req: NextRequest,
): Promise<{ authenticated: boolean; isAdmin?: boolean; isCustomer?: boolean }> {
  try {
    // Call our /api/auth/me endpoint to get the actual authentication status
    const origin = req.nextUrl.origin;
    const meUrl = new URL('/api/auth/me', origin);
    const res = await fetch(meUrl, {
      headers: {
        cookie: req.headers.get('cookie') ?? '',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      return { authenticated: false };
    }

    const data = await res.json();

    if (!data.authenticated) {
      return { authenticated: false };
    }

    // Check user roles from teams
    let hasAdminRole =
      data.teams?.some((team: any) => Array.isArray(team.roles) && team.roles.includes('admin')) ??
      false;

    let hasCustomerRole =
      data.teams?.some(
        (team: any) => Array.isArray(team.roles) && team.roles.includes('customer'),
      ) ?? false;

    // Fallback to preferences if teams don't have roles
    if (!hasAdminRole && !hasCustomerRole && data.preferences?.role) {
      hasAdminRole = data.preferences.role === 'admin';
      hasCustomerRole = data.preferences.role === 'customer';
    }

    return {
      authenticated: true,
      isAdmin: hasAdminRole,
      isCustomer: hasCustomerRole,
    };
  } catch (error) {
    return { authenticated: false };
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Check authentication status first
  const authStatus = await checkAuthentication(req);

  // If not authenticated, redirect to login (except for public paths)
  if (!authStatus.authenticated) {
    if (!isPublicPath(pathname)) {
      return NextResponse.redirect(buildLoginRedirectUrl(req));
    }
    return NextResponse.next();
  }

  // User is authenticated - implement role-based redirects

  // Role-based redirects for authenticated users
  if (authStatus.isAdmin) {
    // Admin users should be on admin routes
    if (pathname === '/' || pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
      return NextResponse.redirect(new URL('/admin', req.nextUrl.origin));
    }

    // Admin users can access admin routes
    if (isAdminPath(pathname)) {
      return NextResponse.next();
    }

    // Admin users visiting login should go to admin
    if (pathname.startsWith('/auth/v2/login')) {
      return NextResponse.redirect(new URL('/admin', req.nextUrl.origin));
    }
  } else if (authStatus.isCustomer) {
    // Customer users should be on dashboard routes
    if (pathname === '/' || isAdminPath(pathname)) {
      return NextResponse.redirect(new URL('/dashboard', req.nextUrl.origin));
    }

    // Customer users can access dashboard routes
    if (isDashboardPath(pathname)) {
      return NextResponse.next();
    }

    // Customer users visiting login should go to dashboard
    if (pathname.startsWith('/auth/v2/login')) {
      return NextResponse.redirect(new URL('/dashboard', req.nextUrl.origin));
    }
  } else {
    // Users with no roles - redirect to unauthorized page only for protected routes
    if (pathname === '/' || isAdminPath(pathname) || isDashboardPath(pathname)) {
      return NextResponse.redirect(new URL('/unauthorized', req.nextUrl.origin));
    }

    // Users with no roles can access login and onboarding
    if (pathname.startsWith('/auth/v2/login') || pathname.startsWith('/auth/onboarding')) {
      return NextResponse.next();
    }
  }

  // Additional route protection - prevent cross-role access
  if (isAdminPath(pathname) && !authStatus.isAdmin) {
    return NextResponse.redirect(new URL('/unauthorized', req.nextUrl.origin));
  }

  if (isDashboardPath(pathname) && !authStatus.isCustomer) {
    return NextResponse.redirect(new URL('/unauthorized', req.nextUrl.origin));
  }

  // Allow access to public paths and other authenticated routes
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
