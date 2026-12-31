import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VivaVerify AI — Hệ thống Xác thực Năng lực Thật qua Vấn đáp Socratic",
  description:
    "Nền tảng SaaS Vấn đáp Socratic Tiếng Việt chống gian lận AI đa tầng, chẩn đoán ngộ nhận tư duy và cấp Chứng thư Năng lực cho Đại học & Doanh nghiệp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
