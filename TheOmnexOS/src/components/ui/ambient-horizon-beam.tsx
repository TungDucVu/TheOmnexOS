import { cn } from "@/lib/utils";

interface AmbientHorizonBeamProps {
  variant?: "onboarding";
  className?: string;
}

/**
 * Pure CSS Ambient Horizon Beam in Omnex Violet for Onboarding Step 1 Welcome.
 * Soft, serene 7deg vertical-cascade shafts at staggered luminosities (same Omnex Violet hue),
 * zero JS runtime, zero image/GIF payload, GPU-composited drift, respects prefers-reduced-motion.
 */
export function AmbientHorizonBeam({ className }: AmbientHorizonBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      {/* 1. Quiet wide top-horizon atmospheric wash (lowest luminance) */}
      <div
        className="animate-horizon-beam-c absolute -top-28 left-1/2 h-[640px] w-[980px] -translate-x-1/2"
        style={{
          background:
            "radial-gradient(ellipse 58% 48% at 50% 10%, rgba(139, 124, 255, 0.14) 0%, rgba(116, 98, 238, 0.06) 46%, transparent 78%)",
          filter: "blur(34px)",
        }}
      />

      {/* 2. Left-of-center soft cascading shaft (mid-low luminance) */}
      <div
        className="animate-horizon-beam-b absolute -top-24 left-[43%] h-[620px] w-[320px] -translate-x-1/2 rotate-[7deg]"
        style={{
          background:
            "linear-gradient(180deg, rgba(148, 132, 255, 0.17) 0%, rgba(139, 124, 255, 0.08) 44%, rgba(116, 98, 238, 0.02) 76%, transparent 100%)",
          maskImage:
            "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.5) 34%, #000 50%, rgba(0,0,0,0.5) 66%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.5) 34%, #000 50%, rgba(0,0,0,0.5) 66%, transparent 100%)",
          filter: "blur(20px)",
        }}
      />

      {/* 3. Centered primary hairline violet filament (subtle bright peak) */}
      <div
        className="animate-horizon-beam-a absolute -top-20 left-[53%] h-[560px] w-[200px] -translate-x-1/2 rotate-[7deg]"
        style={{
          background:
            "linear-gradient(180deg, rgba(218, 210, 255, 0.25) 0%, rgba(154, 138, 255, 0.14) 38%, rgba(139, 124, 255, 0.03) 74%, transparent 100%)",
          maskImage:
            "linear-gradient(90deg, transparent 0%, #000 45%, #000 55%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent 0%, #000 45%, #000 55%, transparent 100%)",
          filter: "blur(10px)",
        }}
      />

      {/* 4. Far-right delicate echo shaft (faintest accent) */}
      <div
        className="animate-horizon-beam-c absolute -top-16 left-[64%] h-[460px] w-[140px] -translate-x-1/2 rotate-[7deg]"
        style={{
          background:
            "linear-gradient(180deg, rgba(164, 150, 255, 0.11) 0%, rgba(139, 124, 255, 0.04) 52%, transparent 100%)",
          maskImage:
            "linear-gradient(90deg, transparent 0%, #000 47%, #000 53%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent 0%, #000 47%, #000 53%, transparent 100%)",
          filter: "blur(12px)",
        }}
      />

      {/* Top horizon hairline glint */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 18%, rgba(148, 132, 255, 0.2) 44%, rgba(220, 212, 255, 0.32) 52%, rgba(148, 132, 255, 0.14) 64%, transparent 84%)",
        }}
      />
    </div>
  );
}
