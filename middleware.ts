import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Routes anyone can visit without a session
const PUBLIC_PATHS = [
  "/",
  "/auth",
  "/auth/login",
  "/auth/2fa",
  "/auth/signup",
  "/auth/check-email",
  "/auth/verify-email",
  "/auth/verify-magic-link",
  "/auth/magic-link",
  "/workspace/invite",
  "/contacts/join",
  "/events",
  "/auth/reset-password",
  "/auth/forgot-password",
  "/auth/confirm-change-password",
  "/auth/oauth/callback",
  "/qr",
  "/privacy",
  // Platform admin is a separate auth domain from the main app's user
  // session — it gates itself client-side against /api/admin/*, not here.
  "/admin",
];

// Onboarding form pages — require auth and are locked once onboarding is done
const ONBOARDING_PATHS = [
  "/auth/details",
  "/auth/workspace",
  "/auth/setting-up",
];

const AUTH_ENTRY_PATHS = ["/auth", "/auth/login", "/auth/signup"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

function isOnboardingPath(pathname: string) {
  return ONBOARDING_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

function isAuthEntryPath(pathname: string) {
  return AUTH_ENTRY_PATHS.includes(pathname);
}

function dashboardUrl(request: NextRequest): URL {
  const workspaceId = request.cookies.get("workspace_id")?.value;
  if (workspaceId) return new URL(`/${workspaceId}/dashboard`, request.url);
  return new URL("/auth/select-workspace", request.url);
}

// every gated navigation is checked against the real session instead of trusting a local flag.
async function hasValidSession(request: NextRequest): Promise<boolean> {
  const cookie = request.headers.get("cookie");
  if (!cookie || !API_URL) return false;
  try {
    const res = await fetch(`${API_URL}/api/auth/session`, {
      headers: { cookie },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const onboardingDone = request.cookies.get("onboarding_done")?.value;

  const needsAuth = isOnboardingPath(pathname) || !isPublicPath(pathname);
  const needsSessionCheck = needsAuth || isAuthEntryPath(pathname);

  if (!needsSessionCheck) {
    return NextResponse.next();
  }

  const authed = await hasValidSession(request);

  // Unauthenticated users can't access onboarding or workspace routes
  if (needsAuth && !authed) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  // Completed users can't go back into the onboarding flow
  if (authed && onboardingDone && isOnboardingPath(pathname)) {
    return NextResponse.redirect(dashboardUrl(request));
  }

  // Authenticated users hitting auth pages go straight to the dashboard
  if (authed && isAuthEntryPath(pathname)) {
    return NextResponse.redirect(dashboardUrl(request));
  }

  return NextResponse.next();
}

export const config = {
  // Excludes api — it's proxied straight to the backend (next.config.ts); gating it here would redirect login requests before they arrive.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
