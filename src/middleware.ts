import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const start = Date.now();
  
  // Log slow requests
  const response = NextResponse.next();
  
  // Add timing header for debugging
  response.headers.set('X-Response-Time', `${Date.now() - start}ms`);
  
  // Monitor session API calls specifically
  if (request.nextUrl.pathname.includes('/api/auth/get-session')) {
    console.log(`🕐 Session API: ${request.nextUrl.pathname} - Start`);
    
    // We can't await here, but we can set up monitoring
    response.headers.set('X-Session-Debug', 'true');
  }
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/auth (auth routes - avoid infinite loops)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};