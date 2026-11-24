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
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const PILLARS = [
  {
    icon: FolderLock,
    title: "Multi-Workspace Isolation",
    detail:
      "Tách biệt hoàn toàn dữ liệu, tài liệu và giọng văn theo từng dự án hoặc khách hàng bằng PostgreSQL Row Level Security ngay ở tầng cơ sở dữ liệu.",
  },
  {
    icon: Sparkles,
    title: "Ghost Task Detector",
    detail:
      "Nhận diện tự động các lời hứa và yêu cầu ẩn trong email, tin nhắn hay ghi chú họp để chuyển thành danh sách đầu việc kèm hạn chót rõ ràng.",
  },
  {
    icon: Brain,
    title: "Brain Vault theo ngữ cảnh",
    detail:
      "Lưu trữ ghi chú, quy trình nội bộ và phong cách giao tiếp riêng cho từng không gian để AI soạn phản hồi đúng chất, không trộn chéo thông tin.",
  },
  {
    icon: ShieldCheck,
    title: "Core Shield & Chống khóa hạ tầng",
    detail:
      "Kiến trúc mở sẵn sàng đóng gói Docker tự chủ trên hạ tầng riêng, xác thực danh tính ở server và không bao giờ dùng dữ liệu người dùng để huấn luyện chung.",
  },
] as const;

const ROLES = [
  {
    group: "Freelancer & Solopreneur",
    outcome:
      "Quản lý song song 4–5 khách hàng trên cùng một ứng dụng mà không sợ lộ thông tin chéo hay lệch giọng văn khi trả lời email.",
  },
  {
    group: "Agency sáng tạo & công nghệ",
    outcome:
      "Tập trung brief dự án vào từng không gian khách hàng, nhặt nhanh đầu việc từ phản hồi và rút ngắn thời gian soạn báo cáo định kỳ.",
  },
  {
    group: "B2B Sales & Vận hành",
    outcome:
      "Không bỏ sót lời hứa gửi báo giá hay tài liệu kỹ thuật sau mỗi cuộc họp demo; đồng bộ tri thức nội bộ thành trợ lý trả lời tức thì.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="focus-visible:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#pillars" className="transition-colors hover:text-foreground">
              Tính năng lõi
            </a>
            <a href="#solutions" className="transition-colors hover:text-foreground">
              Giải pháp
            </a>
            <a href="#pricing" className="transition-colors hover:text-foreground">
              Gói sử dụng
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Đăng nhập
            </Link>
            <Link
              href="/onboarding"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Bắt đầu miễn phí
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero section */}
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-12 px-6 py-16 lg:grid-cols-12 lg:py-24">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Company Brain & Personal AI OS</Badge>
              <Badge variant="outline">MVP v1</Badge>
            </div>

            <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
              Hệ điều hành AI chủ động cho từng không gian làm việc độc lập.
            </h1>

            <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
              TheOmnexOS gom tri thức rời rạc, ghi chú họp và giọng văn của từng
              khách hàng vào những không gian tách biệt tuyệt đối — tự động phát
              hiện việc bị bỏ quên và soạn phản hồi chính xác ngay trong 60 giây
              cài đặt.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/onboarding"
                className={buttonVariants({ variant: "default", size: "lg" })}
              >
                <Zap data-icon="inline-start" />
                Thiết lập nhanh trong 60 giây
              </Link>
              <Link
                href="/workspace"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <Layers data-icon="inline-start" />
                Mở không gian làm việc
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border pt-6 text-sm">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-lg font-semibold text-foreground">
                  60s
                </span>
                <span className="text-xs text-muted-foreground">
                  Khởi tạo không gian đầu tiên
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-lg font-semibold text-foreground">
                  100% RLS
                </span>
                <span className="text-xs text-muted-foreground">
                  Cô lập dữ liệu tầng PostgreSQL
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-lg font-semibold text-foreground">
                  Gemini
                </span>
                <span className="text-xs text-muted-foreground">
                  Sẵn sàng dùng gói miễn phí
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <InteractiveSandbox />
          </div>
        </section>

        <Separator />

        {/* Core Pillars */}
        <section id="pillars" className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="flex flex-col gap-2 pb-10">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Bốn lớp nền tảng giải quyết đúng nỗi đau vận hành
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Không bắt đội ngũ phải đổi công cụ hay nhập liệu thủ công theo mẫu
              cứng nhắc — tập trung vào cô lập dữ liệu và hành động chủ động.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex items-start gap-4 border-t border-border pt-6"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-base font-semibold text-foreground">
                      {pillar.title}
                    </h3>
                    <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                      {pillar.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <Separator />

        {/* Roles / Solutions */}
        <section id="solutions" className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="flex flex-col gap-2 lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Phục vụ từ cá nhân đến đội ngũ doanh nghiệp
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Một bộ não gọn nhẹ cho người làm độc lập, mở rộng mượt mà lên
                phân quyền nhóm khi tổ chức tăng quy mô.
              </p>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-8">
              {ROLES.map((role) => (
                <div
                  key={role.group}
                  className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-5"
                >
                  <h3 className="text-base font-medium text-foreground">
                    {role.group}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {role.outcome}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Separator />

        {/* Pricing / Free Start CTA */}
        <section id="pricing" className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-card p-8 md:flex-row md:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Bắt đầu hoàn toàn miễn phí ngay hôm nay
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Gói cá nhân miễn phí với không gian tách biệt, Brain Vault và
                Ghost Task Detector. Nâng cấp lên gói Team / Enterprise khi đội
                ngũ cần đồng bộ đa nền tảng và hạ tầng riêng.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/onboarding"
                className={buttonVariants({ variant: "default", size: "lg" })}
              >
                Tạo không gian đầu tiên
              </Link>
              <Link
                href="/login"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Đăng nhập tài khoản
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-muted-foreground sm:flex-row">
          <BrandLogo />
          <p>
            TheOmnexOS — Kiến trúc Next.js App Router, Supabase RLS &amp; Vercel
            AI SDK.
          </p>
        </div>
      </footer>
    </div>
  );
}
