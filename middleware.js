import { NextResponse } from 'next/server';

const homeFor = (role, status) => {
  if (role === 'patient') return '/patient';
  if (role === 'doctor') return status === 'approved' ? '/dashboard' : '/pending';
  if (role === 'admin') return '/dashboard';
  return '/';
};

const decodeSession = (token) => {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    return { role: payload.role, status: payload.status };
  } catch {
    return null;
  }
};

const within = (pathname, base) =>
  pathname === base || pathname.startsWith(`${base}/`);

const isAllowed = (pathname, role, status) => {
  if (pathname === '/' || within(pathname, '/login')) return true;
  if (!role) return true;
  if (role === 'patient') return within(pathname, '/patient');
  if (role === 'doctor') {
    if (status !== 'approved')
      return pathname === '/pending' || within(pathname, '/doctor/profile');
    return (
      pathname === '/dashboard' ||
      within(pathname, '/patients') ||
      within(pathname, '/doctor/profile')
    );
  }
  if (role === 'admin')
    return (
      pathname === '/dashboard' ||
      within(pathname, '/doctors') ||
      within(pathname, '/patients') ||
      within(pathname, '/admin')
    );
  return false;
};

export function middleware(req) {
  const token = req.cookies.get('token')?.value;
  const { pathname } = req.nextUrl;
  const session = token ? decodeSession(token) : null;

  if (!token || !session) {
    if (pathname === '/' || pathname.startsWith('/login'))
      return NextResponse.next();
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (pathname.startsWith('/login'))
    return NextResponse.redirect(
      new URL(homeFor(session.role, session.status), req.url),
    );

  if (!isAllowed(pathname, session.role, session.status))
    return NextResponse.redirect(
      new URL(homeFor(session.role, session.status), req.url),
    );

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|api|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|opengraph-image|twitter-image|icon|apple-icon|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?)).*)',
  ],
};
