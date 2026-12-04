import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  getMarketingOrigin,
  getOsOrigin,
  getSupabaseCookieDomain,
  isAppRoutePath,
  isMarketingHost,
  isOsHost,
  isSharedUtilityPath,
} from "@/lib/domains";
import { isSupabaseConfigured } from "@/lib/env";

const PROTECTED_PREFIXES = ["/workspace", "/onboarding"];

export async function updateSession(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const { pathname, search } = request.nextUrl;
  const onOsHost = isOsHost(host);
  const onMarketingHost = isMarketingHost(host);

  // Host-based routing (production theomnexlabs.com <-> os.theomnexlabs.com only; localhost untouched)
  if (!isSharedUtilityPath(pathname)) {
    if (onMarketingHost && isAppRoutePath(pathname)) {
      return NextResponse.redirect(`${getOsOrigin()}${pathname}${search}`, 308);
    }

    if (onOsHost && pathname !== "/" && !isAppRoutePath(pathname)) {
      return NextResponse.redirect(
        `${getMarketingOrigin()}${pathname}${search}`,
        308
      );
    }
  }

  let response = NextResponse.next({ request });
  if (onOsHost) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  if (!isSupabaseConfigured()) {
    if (onOsHost && pathname === "/") {
      const target = request.nextUrl.clone();
      target.pathname = "/login";
      return NextResponse.redirect(target);
    }
    return response;
  }

  const cookieDomain = getSupabaseCookieDomain(host);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: cookieDomain
        ? {
            domain: cookieDomain,
            path: "/",
            sameSite: "lax",
            secure: true,
          }
        : undefined,
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          if (onOsHost) {
            response.headers.set("X-Robots-Tag", "noindex, nofollow");
          }
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(
              name,
              value,
              cookieDomain
                ? { ...options, domain: cookieDomain, secure: true }
                : options
            )
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (onOsHost && pathname === "/") {
    const target = request.nextUrl.clone();
    target.pathname = user ? "/workspace" : "/login";
    return NextResponse.redirect(target);
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
