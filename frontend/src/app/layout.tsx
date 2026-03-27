import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TeenUp Mini LMS",
  description: "Student–Parent management & class scheduling",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
