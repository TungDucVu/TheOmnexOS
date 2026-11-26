"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface SmoothLogoLinkProps {
  className?: string;
  children: ReactNode;
}

/**
 * Scrolls smoothly back to the top when clicking the brand logo on the homepage (/).
 * On any other route, navigates normally to /.
 */
export function SmoothLogoLink({ className, children }: SmoothLogoLinkProps) {
  const pathname = usePathname();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/") return;
    if (window.scrollY < 2) return;

    e.preventDefault();

    const startY = window.scrollY;
    const duration = 560;
    const startTime = performance.now();

    function easeOutExpo(t: number) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo(0, startY * (1 - easeOutExpo(progress)));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
    }

    requestAnimationFrame(step);
  }

  return (
    <Link href="/" onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
