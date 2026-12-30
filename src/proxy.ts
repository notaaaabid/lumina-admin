import { clerkClient, clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

function extractRoleFromClaims(sessionClaims: Record<string, unknown> | null | undefined): string | undefined {
  if (!sessionClaims) return undefined;
  const metadata = sessionClaims.metadata as Record<string, unknown> | undefined;
  if (typeof metadata?.role === 'string') return metadata.role;
  const publicMetadata = sessionClaims.publicMetadata as Record<string, unknown> | undefined;
  if (typeof publicMetadata?.role === 'string') return publicMetadata.role;
  const publicMetaSnake = sessionClaims.public_metadata as Record<string, unknown> | undefined;
  if (typeof publicMetaSnake?.role === 'string') return publicMetaSnake.role;
  return undefined;
}

export default clerkMiddleware(async (auth, req) => {
  const { pathname } = req.nextUrl;

  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return NextResponse.next();
  }

  const isProtectedPath = pathname === '/' || pathname === '/admin' || pathname.startsWith('/admin/');
  if (!isProtectedPath) {
    return NextResponse.next();
  }

  const { userId, sessionClaims } = await auth();

  if (!userId) {
    const loginUrl = new URL('/admin/login', req.url);
    loginUrl.searchParams.set('redirect_url', req.url);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/admin/permission-denied' || pathname.startsWith('/admin/permission-denied/')) {
    return NextResponse.next();
  }

  let role = extractRoleFromClaims(sessionClaims as Record<string, unknown> | undefined);

  if (!role) {
    try {
      const client = await clerkClient();
      const user = await client.users.getUser(userId);
      const pubMeta = user.publicMetadata as { role?: unknown } | undefined;
      if (typeof pubMeta?.role === 'string') {
        role = pubMeta.role;
      }
    } catch {
      return NextResponse.redirect(new URL('/admin/permission-denied', req.url));
    }
  }

  if (role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/admin/permission-denied', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
