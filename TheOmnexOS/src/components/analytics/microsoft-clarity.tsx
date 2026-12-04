"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { isOsHost } from "@/lib/domains";

const CLARITY_PROJECT_ID = "zllvwjsny0";

/**
 * Private / authenticated / workspace routes that Microsoft Clarity MUST NEVER record.
 * Any multi-segment route (e.g. `/<workspace-slug>/<section>`, `/dev/...`) is also excluded.
 */
const EXCLUDED_FIRST_SEGMENTS = new Set([
  "login",
  "signup",
  "onboarding",
  "workspace",
  "dev",
  "auth",
  "api",
]);

export function isPublicMarketingPath(pathname: string | null): boolean {
  if (!pathname) return false;
  const trimmed = pathname.split("?")[0]?.replace(/\/+$/, "") || "/";
  if (trimmed === "/") return true;

  const segments = trimmed.split("/").filter(Boolean);
  // Every workspace app route has 2+ segments: /<workspace-slug>/<section>
  if (segments.length !== 1) return false;

  const first = segments[0]!.toLowerCase();
  return !EXCLUDED_FIRST_SEGMENTS.has(first);
}

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

export function MicrosoftClarity() {
  const pathname = usePathname();
  const onOsSubdomain =
    typeof window !== "undefined" && isOsHost(window.location.hostname);
  const allowed = !onOsSubdomain && isPublicMarketingPath(pathname);

  useEffect(() => {
    if (!allowed && typeof window !== "undefined" && typeof window.clarity === "function") {
      try {
        window.clarity("consent", false);
      } catch {
        // Ignore if Clarity hasn't initialized yet
      }
    }
  }, [allowed, pathname]);

  if (!allowed) {
    return null;
  }

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");`}
    </Script>
  );
}
