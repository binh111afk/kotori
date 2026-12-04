import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: {
    default: "Kotori — Học tiếng Nhật mỗi ngày",
    template: "%s · Kotori",
  },
  description:
    "Học tiếng Nhật từ số 0 đến JLPT N5: kana, từ vựng, ngữ pháp, luyện nghe — nhớ lâu nhờ ôn tập ngắt quãng, giải thích tiếng Việt dễ hiểu.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6f0" },
    { media: "(prefers-color-scheme: dark)", color: "#17131a" },
  ],
};

// Chạy trước lần tô màu đầu tiên để không bị chớp nền sáng/tối lúc tải trang.
const themeNoFlashScript = `(function(){try{var t=localStorage.getItem("kotori-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <PwaRegister />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* App Router root layout includes these fonts on every page. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Lora:wght@500;600;700&family=Zen+Maru+Gothic:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeNoFlashScript }} />
      </head>
      <body className="relative flex min-h-full flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lift"
        >
          Chuyển đến nội dung chính
        </a>
        <div
          aria-hidden
          className="washi-grain pointer-events-none fixed inset-0 z-50"
        />
        {/* Header đọc session (cookies) — bọc Suspense để các trang tĩnh vẫn prerender được */}
        <Suspense
          fallback={<div aria-hidden className="h-16 border-b border-border bg-background" />}
        >
          <SiteHeader />
        </Suspense>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
