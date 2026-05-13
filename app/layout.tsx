import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "고속도로 법령 검색 | 한국도로공사",
  description: "고속도로 관련 법령·규정을 AI로 빠르게 검색합니다",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
