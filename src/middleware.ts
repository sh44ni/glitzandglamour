import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const ADMIN_COOKIE = 'admin_session';

if (!process.env.ADMIN_JWT_SECRET) {
    throw new Error('[SECURITY] ADMIN_JWT_SECRET env variable is not set. App cannot start safely.');
}
const SECRET = new TextEncoder().encode(process.env.ADMIN_JWT_SECRET);

async function isAdminAuthenticated(req: NextRequest): Promise<boolean> {
    const token = req.cookies.get(ADMIN_COOKIE)?.value;
    if (!token) return false;
    try {
        await jwtVerify(token, SECRET);
        return true;
    } catch {
        return false;
    }
}

function requestOrigin(req: NextRequest): string {
    const forwardedHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').split(',')[0].trim();
    if (!forwardedHost) {
        return process.env.NODE_ENV === 'production' ? 'https://www.glitzandglamours.com' : req.nextUrl.origin;
    }
    const hostOnly = forwardedHost.split(':')[0].toLowerCase();
    if (process.env.NODE_ENV === 'production' && (hostOnly === 'localhost' || hostOnly === '127.0.0.1') && req.headers.get('x-forwarded-proto') === 'https') {
        return 'https://www.glitzandglamours.com';
    }
    const canonicalHost = hostOnly === 'glitzandglamours.com' ? 'www.glitzandglamours.com' : forwardedHost;
    const proto = (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim()
        || (/^(localhost|127\.0\.0\.1)(:|$)/i.test(canonicalHost) ? 'http' : 'https');
    return `${proto}://${canonicalHost}`;
}

/**
 * Middleware:
 * - /admin routes: checked via standalone admin_session JWT cookie (NOT NextAuth)
 * - All other routes: pass through (customer pages handle their own auth in-page)
 */
export default async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // ── Canonical host redirect: non-www → www.glitzandglamours.com (Production Only) ──
    const host = (req.headers.get('host') || req.nextUrl.host || '').split(':')[0].toLowerCase();
    const search = req.nextUrl.search || '';

    const isLocal =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host.startsWith('192.168.') ||
        host.startsWith('10.') ||
        host.startsWith('172.') ||
        host.endsWith('.local');

    if (!isLocal && process.env.NODE_ENV === 'production') {
        // NextAuth OAuth callbacks (e.g. Apple, Google) POST to the exact redirect_uri
        // that was registered — typically the non-www AUTH_URL host. Redirecting these
        // requests converts the POST to a GET and drops code/state/id_token from the body,
        // causing "response parameter state missing". Exempt all /api/auth/* paths.
        const isAuthCallback = pathname.startsWith('/api/auth/');

        if (!isAuthCallback && host === 'glitzandglamours.com') {
            return NextResponse.redirect(`https://www.glitzandglamours.com${pathname}${search}`, 301);
        }

        // ── HTTP → HTTPS redirect (SEO: fixes 406 on http:// version) ──
        const proto = req.headers.get('x-forwarded-proto');
        if (!isAuthCallback && proto === 'http' && (host === 'www.glitzandglamours.com' || host === 'glitzandglamours.com')) {
            return NextResponse.redirect(`https://www.glitzandglamours.com${pathname}${search}`, 301);
        }
    }

    if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
        // Skip auth check for the admin login page and the admin auth API (login endpoint)
        if (pathname === '/admin/login' || pathname === '/api/admin/auth') {
            const authed = await isAdminAuthenticated(req);
            if (pathname === '/admin/login') {
                return authed
                    ? NextResponse.redirect(new URL('/admin', requestOrigin(req)))
                    : NextResponse.next();
            }
            // /api/admin/auth (login POST / logout DELETE) — always pass through
            return NextResponse.next();
        }

        // Protect all other /admin pages AND /api/admin/* routes
        const authed = await isAdminAuthenticated(req);
        if (!authed) {
            if (pathname.startsWith('/api/admin')) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            }
            return NextResponse.redirect(new URL('/admin/login', requestOrigin(req)));
        }
    }

    // CORS preflight for all APIs (testing app in Expo Web)
    if (pathname.startsWith('/api/')) {
        if (req.method === 'OPTIONS') {
            return new NextResponse(null, {
                status: 204,
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
            });
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico, robots.txt, sitemap.xml, llms.txt, manifest.json
         * - Public assets in /services/, /icons/, etc.
         */
        '/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|mp4|webm)).*)',
    ],
};
