"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  KeyRound,
  Layers,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  CommandPalette,
  type CommandAction,
} from "@/components/command-palette";
import { Kbd } from "@/components/ui/kbd";

export function MarketingCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: "onboarding",
        group: "Bắt đầu nhanh",
        label: "Thiết lập không gian trong 60 giây",
        hint: "/onboarding",
        icon: Zap,
        onSelect: () => router.push("/onboarding"),
      },
      {
        id: "workspace",
        group: "Bắt đầu nhanh",
        label: "Mở không gian làm việc (Workspace)",
        hint: "/workspace",
        icon: Layers,
        onSelect: () => router.push("/workspace"),
      },
      {
        id: "login",
        group: "Bắt đầu nhanh",
        label: "Đăng nhập / Tạo tài khoản",
        hint: "/login",
        icon: KeyRound,
        onSelect: () => router.push("/login"),
      },
      {
        id: "architecture",
        group: "Khám phá trang",
        label: "Xem 4 lớp kiến trúc lõi",
        hint: "#architecture",
        icon: Sparkles,
        onSelect: () => {
          document
            .getElementById("architecture")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      },
      {
        id: "solutions",
        group: "Khám phá trang",
        label: "Giải pháp cho Cá nhân, Agency & B2B",
        hint: "#solutions",
        icon: Compass,
        onSelect: () => {
          document
            .getElementById("solutions")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      },
    ],
    [router]
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-7 items-center gap-2 rounded-md border border-border bg-white/[0.03] px-2 text-xs text-muted-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-foreground sm:inline-flex"
        aria-label="Mở bảng lệnh nhanh"
      >
        <Search className="size-3.5" />
        <span className="pr-1">Lệnh nhanh</span>
        <span className="flex items-center gap-0.5">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <CommandPalette open={open} onOpenChange={setOpen} actions={actions} />
    </>
  );
}
