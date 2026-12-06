import { type NextRequest, NextResponse } from 'next/server';

const AUTH_ROUTES = ['/login', '/register'];
const PROTECTED_PREFIXES = ['/onboarding', '/settings', '/profile', '/achievements', '/admin'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get('access_token')?.value;
  const refreshToken = request.cookies.get('refresh_token')?.value;

  // Never bounce users when access_token expired if refresh_token is still present;
  // client API single-flight refresh handles renewing access_token seamlessly.
  const hasSessionCookie = Boolean(accessToken || refreshToken);

  if (AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    if (hasSessionCookie) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  if (
    PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) &&
    !hasSessionCookie
  ) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/onboarding/:path*',
    '/settings/:path*',
    '/profile/:path*',
    '/achievements/:path*',
    '/admin/:path*',
  ],
};
