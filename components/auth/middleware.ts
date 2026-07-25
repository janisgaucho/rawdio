import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Vérifie si la requête concerne une page admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const adminCookie = request.cookies.get('rawdio_admin_access');

    // Si le cookie est absent ou n'a pas la bonne valeur, on redirige
    if (!adminCookie || adminCookie.value !== 'granted') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};