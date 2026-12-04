import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Outfit } from "next/font/google";
import { CoachFloatingWidget } from "@/features/integration/components/CoachBear";
import { SiteHeader } from "@/features/integration/components/SiteHeader";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-outfit",
});

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-noto-sans-kr",
});

// 모든 페이지에 한국어 설정, 공통 헤더와 메타데이터를 적용합니다.
export const viewport: Viewport = {
  themeColor: "#174630",
};

export const metadata: Metadata = {
  title: {
    default: "탄단지 계산기",
    template: "%s | 탄단지",
  },
  description:
    "성별, 나이, 키, 체중과 활동량으로 나에게 맞는 하루 칼로리와 탄단지를 계산하고 기록하세요.",
  appleWebApp: {
    capable: true,
    title: "탄단지",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className={`${outfit.variable} ${notoSansKr.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          본문으로 이동
        </a>
        <SiteHeader />
        {/* 반복되는 하단 문구를 없애고 각 페이지의 입력과 기록만 표시합니다. */}
        <div className="app-content">{children}</div>
        <CoachFloatingWidget />
      </body>
    </html>
  );
}
