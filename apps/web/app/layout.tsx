import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Đồi Đom Đóm — Học mà chơi",
  description: "Nền tảng game học tập cho học sinh tiểu học & THCS",
  icons: {
    icon: [
      {
        url: "/icon-64.png",
        type: "image/png",
        sizes: "64x64",
      },
      {
        url: "/icon-48.png",
        type: "image/png",
        sizes: "48x48",
      },
      {
        url: "/icon-32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/icon-16.png",
        type: "image/png",
        sizes: "16x16",
      },
      {
        url: "/favicon.ico",
        type: "image/x-icon",
      },
    ],
    apple: [
      {
        url: "/icon-180.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
