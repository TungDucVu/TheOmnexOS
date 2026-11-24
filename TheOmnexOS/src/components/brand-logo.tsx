import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  variant?: "wordmark" | "mark";
  showOsSuffix?: boolean;
}

export function BrandLogo({
  className,
  variant = "wordmark",
  showOsSuffix = true,
}: BrandLogoProps) {
  if (variant === "mark") {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image
          src="/brand/theomnex-mark.png"
          alt="TheOmnexOS"
          width={28}
          height={28}
          className="size-7 object-contain"
          priority
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Image
        src="/brand/theomnex-wordmark-dark.png"
        alt="The Omnex"
        width={136}
        height={27}
        className="h-6 w-auto object-contain"
        priority
      />
      {showOsSuffix ? (
        <span className="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-primary">
          OS
        </span>
      ) : null}
    </span>
  );
}
