import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "샤비테일 운영 대시보드",
  description: "샤비테일 매출·정산·상품·고객 운영 대시보드",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
