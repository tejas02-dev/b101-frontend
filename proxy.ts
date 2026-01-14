import { NextRequest, NextResponse } from 'next/server';

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
];

// Helper function to check if a path matches any pattern
function matchesPatterns(path: string, patterns: string[]) {
  return patterns.some(pattern => {
    if (pattern.endsWith('/**')) {
      const basePath = pattern.slice(0, -3);
      return path === basePath || path.startsWith(basePath + '/');
    }
    return path === pattern;
  });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip proxy for API routes, static files, and Next.js internals
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.') // files with extensions
  ) {
    return NextResponse.next();
  }

  // Check if route is public
  if (matchesPatterns(pathname, PUBLIC_ROUTES)) {
    return NextResponse.next();
  }

  // Check for authentication cookies (backend uses accessToken and refreshToken)
  const accessTokenCookie = request.cookies.get('accessToken');
  const refreshTokenCookie = request.cookies.get('refreshToken');

  // If no auth cookies and trying to access protected route, redirect to login
  if (!accessTokenCookie && !refreshTokenCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Allow access to protected routes if cookies exist
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

