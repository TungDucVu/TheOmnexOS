import { cn } from "@/lib/utils";

/**
 * Raycast-style tactile keyboard shortcut keycap.
 */
export function Kbd({
  className,
  children,
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-white/12 border-b-white/20 bg-white/[0.06] px-1.5 font-mono text-[10px] font-medium leading-none text-muted-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]",
        className
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}
