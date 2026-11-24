import Link from "next/link";
import {
  Brain,
  FolderLock,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { InteractiveSandbox } from "@/components/marketing/interactive-sandbox";
import { MarketingCommand } from "@/components/marketing/marketing-command";
import {
  BrainVaultVisual,
  GhostTaskVisual,
  InfraVisual,
  IsolationVisual,
  SpotlightCell,
} from "@/components/marketing/pillar-visuals";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    id: "isolation",
    icon: FolderLock,
    title: "Multi-Workspace Isolation",
    detail:
      "Mỗi dự án hoặc khách hàng vận hành trong một không gian tách biệt tuyệt đối, khóa cứng ở tầng PostgreSQL Row Level Security để loại bỏ hoàn toàn nguy cơ rò rỉ dữ liệu chéo.",
    Visual: IsolationVisual,
  },
  {
    id: "ghost",
    icon: Sparkles,
    title: "Ghost Task Detector",
    detail:
      "Đọc email, tin nhắn và ghi chú cuộc họp để tự động trích xuất lời hứa, yêu cầu phát sinh và hạn chót thành đầu việc rõ ràng trước khi bị trôi mất.",
    Visual: GhostTaskVisual,
  },
  {
    id: "vault",
    icon: Brain,
    title: "Brain Vault theo ngữ cảnh",
    detail:
      "Tập trung tài liệu, bảng giá và giọng văn riêng cho từng không gian. Khi cần soạn phản hồi, trợ lý AI chỉ đọc đúng tri thức của không gian đang mở.",
    Visual: BrainVaultVisual,
  },
  {
    id: "infra",
    icon: ShieldCheck,
    title: "Core Shield & Tự chủ hạ tầng",
    detail:
      "Xác thực JWT ở server, bảo vệ dữ liệu chuẩn doanh nghiệp và sẵn sàng đóng gói Docker để chuyển lên VPS riêng hoặc hạ tầng Cloud độc lập bất cứ lúc nào.",
    Visual: InfraVisual,
  },
] as const;

const AUDIENCES = [
  {
    role: "Freelancer & Solopreneur",
    summary: "Tách biệt 4–5 khách hàng trên cùng một giao diện",
    detail:
      "Chuyển không gian trong một cú nhấp chuột, giữ nguyên giọng văn và lịch sử dự án của từng khách hàng mà không phải lặp lại ngữ cảnh cho AI.",
  },
  {
    role: "Agency sáng tạo & công nghệ",
    summary: "Bắt gọn mọi yêu cầu phát sinh từ email & cuộc họp",
    detail:
      "Gom brief chiến dịch vào Brain Vault, nhặt nhanh đầu việc từ phản hồi khách hàng và soạn báo cáo định kỳ đúng cấu trúc chuẩn của nhóm.",
  },
  {
    role: "B2B Sales & Vận hành",
    summary: "Không bỏ sót lời hứa gửi báo giá và tài liệu kỹ thuật",
    detail:
      "Chuyển ghi chú cuộc gọi demo thành danh sách hành động ưu tiên và đồng bộ tri thức nội bộ thành bộ não trả lời tức thì cho toàn đội ngũ.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      {/* Translucent Precision Dark Navbar + Raycast ⌘K trigger */}
      <header className="glass-chrome sticky top-0 z-40 border-b border-border">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="focus-visible:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 text-[13px] text-muted-foreground md:flex">
            <a
              href="#architecture"
              className="transition-colors hover:text-foreground"
            >
              Kiến trúc lõi
            </a>
            <a
              href="#solutions"
              className="transition-colors hover:text-foreground"
            >
              Ứng dụng
            </a>
            <a
              href="#pricing"
              className="transition-colors hover:text-foreground"
            >
              Bắt đầu
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <MarketingCommand />
            <Link
              href="/login"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className:
                  "text-[13px] text-muted-foreground hover:text-foreground",
              })}
            >
              Đăng nhập
            </Link>
            <Link
              href="/onboarding"
              className={cn(
                buttonVariants({ size: "sm" }),
                "cta-bone text-[13px] font-medium"
              )}
            >
              Bắt đầu miễn phí
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero with Linear coordinate grid + horizon glow + Product-as-Hero window */}
        <section className="hero-horizon relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="hero-grid pointer-events-none absolute inset-0"
          />
          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
            <div className="flex max-w-3xl flex-col gap-5">
              <h1 className="text-4xl font-medium tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                Hệ điều hành AI chủ động cho từng không gian làm việc độc lập.
              </h1>

              <p className="max-w-2xl text-[15px] leading-[1.6] text-muted-foreground sm:text-[17px]">
                TheOmnexOS hợp nhất tri thức nội bộ, ghi chú họp và giọng văn
                của từng khách hàng vào các không gian cô lập hoàn toàn — tự
                động phát hiện việc bị bỏ quên và soạn phản hồi chuẩn xác ngay
                trong 60 giây cài đặt.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/onboarding"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "cta-bone h-10 px-4 text-[13px] font-medium"
                  )}
                >
                  <Zap data-icon="inline-start" />
                  Thiết lập nhanh trong 60 giây
                </Link>
                <Link
                  href="/workspace"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "h-10 px-4 text-[13px] font-medium",
                  })}
                >
                  <Layers data-icon="inline-start" />
                  Mở không gian làm việc
                </Link>
              </div>
            </div>

            <InteractiveSandbox />
          </div>
        </section>

        {/* Architectural Hairline 2x2 Bento Grid with Raycast Spotlight & Linear SVG Visuals */}
        <section id="architecture" className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-6 py-20">
            <div className="flex max-w-2xl flex-col gap-3 pb-12">
              <h2 className="text-2xl font-medium tracking-[-0.025em] text-foreground sm:text-3xl">
                Thiết kế cho tốc độ vận hành và sự tập trung dài hạn
              </h2>
              <p className="text-[15px] leading-[1.6] text-muted-foreground">
                Giảm tối đa nhiễu thị giác, tách biệt dữ liệu ở tầng cơ sở dữ
                liệu và biến mọi ghi chú rời rạc thành hành động có thể kiểm
                soát.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-2">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                const Visual = pillar.Visual;
                return (
                  <SpotlightCell
                    key={pillar.id}
                    className="border-r border-b border-border p-7"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 items-center justify-center rounded-md border border-border bg-secondary text-primary">
                          <Icon className="size-4" />
                        </span>
                        <h3 className="text-[15px] font-medium text-foreground">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="max-w-prose text-[14px] leading-[1.6] text-muted-foreground">
                        {pillar.detail}
                      </p>
                    </div>
                    <div className="mt-auto pt-1">
                      <Visual />
                    </div>
                  </SpotlightCell>
                );
              })}
            </div>
          </div>
        </section>

        {/* Audience Matrix — Clean Linear Hairline Rows */}
        <section id="solutions" className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-6 py-20">
            <div className="flex max-w-xl flex-col gap-2 pb-10">
              <h2 className="text-2xl font-medium tracking-[-0.025em] text-foreground sm:text-3xl">
                Một hệ thống thống nhất từ cá nhân đến doanh nghiệp
              </h2>
              <p className="text-[15px] leading-[1.6] text-muted-foreground">
                Bắt đầu gọn nhẹ trong một phút cho công việc độc lập, mở rộng
                sang đội ngũ mà không cần thay đổi cấu trúc dữ liệu.
              </p>
            </div>

            <div className="flex flex-col border-t border-border">
              {AUDIENCES.map((item) => (
                <div
                  key={item.role}
                  className="grid grid-cols-1 gap-3 border-b border-border py-7 md:grid-cols-12 md:gap-8"
                >
                  <div className="md:col-span-4">
                    <h3 className="text-[15px] font-medium text-foreground">
                      {item.role}
                    </h3>
                  </div>
                  <div className="flex flex-col gap-1.5 md:col-span-8">
                    <p className="text-[15px] font-medium text-foreground">
                      {item.summary}
                    </p>
                    <p className="max-w-2xl text-[14px] leading-[1.6] text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quiet Closing CTA */}
        <section id="pricing" className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="surface-rim flex flex-col items-start justify-between gap-6 rounded-xl border border-border bg-card p-8 md:flex-row md:items-center md:p-10">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.025em] text-foreground">
                Xây dựng bộ não công việc đầu tiên trong 60 giây
              </h2>
              <p className="max-w-xl text-[14px] leading-[1.6] text-muted-foreground">
                Miễn phí cho trải nghiệm cá nhân với không gian tách biệt, Brain
                Vault và Ghost Task Detector vận hành trên Gemini.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/onboarding"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "cta-bone h-10 px-4 text-[13px] font-medium"
                )}
              >
                Tạo không gian ngay
              </Link>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-10 px-4 text-[13px] font-medium",
                })}
              >
                Đăng nhập
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-muted-foreground sm:flex-row">
          <BrandLogo />
          <p className="font-mono text-[11px] text-muted-foreground">
            TheOmnexOS · Next.js App Router · Supabase RLS · Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}
