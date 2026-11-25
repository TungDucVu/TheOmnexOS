import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://theomnexlabs.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TheOmnexOS — Company Brain & Proactive AI OS",
    template: "%s | TheOmnexOS",
  },
  description:
    "Hệ điều hành AI chủ động chuẩn Precision Dark với Multi-Workspace Isolation, Brain Vault và Ghost Task Detector.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "TheOmnexOS",
    title: "TheOmnexOS — Company Brain & Proactive AI OS",
    description:
      "Tách biệt hoàn toàn dữ liệu theo từng không gian làm việc, phát hiện việc bỏ quên bằng AI và soạn phản hồi theo đúng giọng văn Brain Vault.",
    images: [
      {
        url: "/brand/companies/theomnex-labs-dark.png",
        width: 715,
        height: 176,
        alt: "The Omnex Labs — TheOmnexOS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TheOmnexOS — Company Brain & Proactive AI OS",
    description:
      "Hệ điều hành AI chủ động với Multi-Workspace Isolation, Brain Vault và Ghost Task Detector.",
    images: ["/brand/companies/theomnex-labs-dark.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${jetBrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
        {children}
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}
