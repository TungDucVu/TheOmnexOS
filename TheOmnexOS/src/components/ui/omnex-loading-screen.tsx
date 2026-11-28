import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface OmnexLogoMotionProps {
  /** Pixel size of the square Omnex mark */
  size?: number;
  className?: string;
}

/**
 * Precision SVG motion version of the official Omnex faceted star-prism mark.
 * - Deep, weighted 3.2s breathing cycle across the prism shell, radial facets, and violet halo
 * - Crisp lavender-white specular filament tracing the inner 4-point star negative space
 * - Compositor-only GPU transforms + opacity, respects prefers-reduced-motion
 */
export function OmnexLogoMotion({
  size = 96,
  className,
}: OmnexLogoMotionProps) {
  const uid = useId().replace(/:/g, "");
  const gradLeft = `${uid}-left`;
  const gradRight = `${uid}-right`;
  const gradTrace = `${uid}-trace`;

  return (
    <div
      className={cn(
        "animate-omnex-mark-enter relative inline-flex items-center justify-center",
        className
      )}
      style={{ width: size, height: size }}
    >
      {/* Weighted Omnex Violet breathing halo */}
      <div
        aria-hidden="true"
        className="animate-omnex-halo-breath pointer-events-none absolute -inset-8 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 124, 255, 0.28) 0%, rgba(110, 90, 230, 0.08) 48%, transparent 72%)",
        }}
      />

      <div className="animate-omnex-breath-shell relative size-full">
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          role="img"
          aria-label="TheOmnexOS loading"
          className="relative size-full overflow-visible"
        >
          <title>TheOmnexOS</title>
          <defs>
            {/* Deep Omnex Violet gradient matching the left half of theomnex-mark.png */}
            <linearGradient id={gradLeft} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#725BC2" />
              <stop offset="55%" stopColor="#523E96" />
              <stop offset="100%" stopColor="#3B2B72" />
            </linearGradient>

            {/* Lighter Omnex Violet gradient matching the right half of theomnex-mark.png */}
            <linearGradient id={gradRight} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#947EE6" />
              <stop offset="55%" stopColor="#735EC2" />
              <stop offset="100%" stopColor="#5D49A8" />
            </linearGradient>

            {/* Crisp lavender-white specular filament for the inner star trace */}
            <linearGradient id={gradTrace} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5F2FF" stopOpacity="0.98" />
              <stop offset="50%" stopColor="#B3A6FF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#7C6AF6" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* 1. Top-Left Facet */}
          <path
            d="M50 8 L23 19 L8 44 L11 50 L36 36 L50 10 Z"
            fill={`url(#${gradLeft})`}
            className="animate-omnex-facet"
            style={
              {
                animationDelay: "0ms",
                "--facet-dx": "-3.5px",
                "--facet-dy": "-3.5px",
              } as CSSProperties
            }
          />

          {/* 2. Top-Right Facet */}
          <path
            d="M50 8 L77 19 L92 44 L89 50 L64 36 L50 10 Z"
            fill={`url(#${gradRight})`}
            className="animate-omnex-facet"
            style={
              {
                animationDelay: "90ms",
                "--facet-dx": "3.5px",
                "--facet-dy": "-3.5px",
              } as CSSProperties
            }
          />

          {/* 3. Bottom-Right Facet */}
          <path
            d="M92 44 L87 73 L64 92 L50 90 L64 64 L89 50 Z"
            fill={`url(#${gradRight})`}
            className="animate-omnex-facet"
            style={
              {
                animationDelay: "180ms",
                "--facet-dx": "3.5px",
                "--facet-dy": "3.5px",
              } as CSSProperties
            }
          />

          {/* 4. Bottom-Left Facet */}
          <path
            d="M8 44 L13 73 L36 92 L50 90 L36 64 L11 50 Z"
            fill={`url(#${gradLeft})`}
            className="animate-omnex-facet"
            style={
              {
                animationDelay: "270ms",
                "--facet-dx": "-3.5px",
                "--facet-dy": "3.5px",
              } as CSSProperties
            }
          />

          {/* Hairline inner 4-point star seam */}
          <path
            d="M50 10 L64 36 L89 50 L64 64 L50 90 L36 64 L11 50 L36 36 Z"
            fill="none"
            stroke="rgba(167, 155, 255, 0.24)"
            strokeWidth="0.9"
            strokeLinejoin="miter"
          />

          {/* Travelling specular light trace around the inner 4-point star */}
          <path
            d="M50 10 L64 36 L89 50 L64 64 L50 90 L36 64 L11 50 L36 36 Z"
            fill="none"
            stroke={`url(#${gradTrace})`}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-omnex-star-trace"
          />
        </svg>
      </div>
    </div>
  );
}

interface OmnexLoadingScreenProps {
  size?: number;
  fullScreen?: boolean;
  className?: string;
}

export function OmnexLoadingScreen({
  size = 96,
  fullScreen = true,
  className,
}: OmnexLoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading TheOmnexOS"
      className={cn(
        "flex items-center justify-center bg-background text-foreground",
        fullScreen ? "min-h-dvh w-full" : "min-h-[320px] w-full py-16",
        className
      )}
    >
      <OmnexLogoMotion size={size} />
    </div>
  );
}
