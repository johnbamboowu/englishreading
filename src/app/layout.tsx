import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "英语口语互动阅读",
  description: "IXL风格英语口语互动阅读平台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gradient-to-b from-sky-100 to-indigo-50">
        {children}
      </body>
    </html>
  );
}