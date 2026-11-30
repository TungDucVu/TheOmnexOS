import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://theomnexlabs.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TheOmnexOS: One proactive brain. Zero missed work.",
    template: "%s | TheOmnexOS",
  },
  description:
    "Turn scattered docs and emails into private workspaces. Catch forgotten promises and draft replies in your voice, solo or as a team.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "TheOmnexOS",
    title: "TheOmnexOS: One proactive brain. Zero missed work.",
    description:
      "Turn scattered docs and emails into private workspaces. Catch forgotten promises and draft replies in your voice, solo or as a team.",
    images: [
      {
        url: "/brand/companies/theomnex-labs-dark.png",
        width: 715,
        height: 176,
        alt: "The Omnex Labs: TheOmnexOS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TheOmnexOS: One proactive brain. Zero missed work.",
    description:
      "Turn scattered docs and emails into private workspaces. Catch forgotten promises and draft replies in your voice, solo or as a team.",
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
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "zllvwjsny0");`}
        </Script>
        {children}
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}
