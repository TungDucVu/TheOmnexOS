"use client";

import type { ReactNode } from "react";

interface SmoothNavLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/**
 * Silky-smooth 550ms ease-out scroll (works reliably on Windows/Edge/Chrome
 * even when native CSS scroll-behavior: smooth is bypassed, both up and down).
 */
export function SmoothNavLink({
  href,
  className,
  children,
}: SmoothNavLinkProps) {
  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!href.startsWith("#")) return;
    const id = href.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (id && !target) return;

    e.preventDefault();

    const startY = window.scrollY;
    const headerOffset = 64;
    const targetY = target
      ? Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset)
      : 0;
    const distance = targetY - startY;

    if (Math.abs(distance) < 2) return;

    const duration = 560;
    const startTime = performance.now();

    function easeOutExpo(t: number) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const nextY = startY + distance * easeOutExpo(progress);
      window.scrollTo(0, nextY);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        window.history.replaceState(null, "", href);
      }
    }

    requestAnimationFrame(step);
  }

  return (
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
