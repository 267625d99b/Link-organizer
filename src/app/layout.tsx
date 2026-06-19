import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "منظم المواقع",
  description: "حفظ وتنظيم المواقع المهمة",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="icon" href="/logo.png" type="image/png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
