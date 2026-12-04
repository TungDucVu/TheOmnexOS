import { isWorkspaceSection } from "@/lib/workspace-routing";

export const MARKETING_HOST = "theomnexlabs.com";
export const WWW_MARKETING_HOST = "www.theomnexlabs.com";
export const OS_HOST = "os.theomnexlabs.com";
export const SHARED_COOKIE_DOMAIN = ".theomnexlabs.com";

export function normalizeHost(host: string | null | undefined): string {
  if (!host) return "";
  return host.split(",")[0]!.trim().toLowerCase().replace(/:\d+$/, "");
}

export function isOsHost(host: string | null | undefined): boolean {
  return normalizeHost(host) === OS_HOST;
}

export function isMarketingHost(host: string | null | undefined): boolean {
  const h = normalizeHost(host);
  return h === MARKETING_HOST || h === WWW_MARKETING_HOST;
}

export function isProductionOmnexHost(host: string | null | undefined): boolean {
  return isMarketingHost(host) || isOsHost(host);
}

export function getSupabaseCookieDomain(
  host: string | null | undefined
): string | undefined {
  return isProductionOmnexHost(host) ? SHARED_COOKIE_DOMAIN : undefined;
}

export function getMarketingOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    `https://${MARKETING_HOST}`
  ).replace(/\/+$/, "");
}

export function getOsOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_OS_URL?.trim() || `https://${OS_HOST}`
  ).replace(/\/+$/, "");
}

const APP_ONLY_PREFIXES = [
  "/login",
  "/signup",
  "/onboarding",
  "/workspace",
  "/auth",
  "/dev",
];

/**
 * Returns true if the pathname belongs to the TheOmnexOS application (os.theomnexlabs.com).
 * API routes (/api/*) are intentionally excluded from host redirects so webhooks/fetches work cleanly.
 */
export function isAppRoutePath(pathname: string): boolean {
  if (
    APP_ONLY_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 2 && isWorkspaceSection(segments[1]!)) {
    return true;
  }

  return false;
}

/**
 * Returns true for paths that should be served directly on both hosts without cross-host redirect
 * (API routes, Next.js internals, static files, robots/sitemap).
 */
export function isSharedUtilityPath(pathname: string): boolean {
  return (
    pathname.startsWith("/api/") ||
    pathname === "/api" ||
    pathname.startsWith("/_next/") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/favicon.ico"
  );
}
