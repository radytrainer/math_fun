import type { Metadata, Viewport } from "next";
import { Fredoka, Noto_Sans_Khmer } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/common/AppProviders";

const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka", weight: ["400", "500", "600", "700"], display: "swap" });
const khmer = Noto_Sans_Khmer({ subsets: ["khmer"], variable: "--font-noto-khmer", weight: ["400", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "Little Math Adventure",
  description: "A playful math adventure for children aged 3–4: counting, adding, taking away, groups and sharing – in English and Khmer.",
  applicationName: "Little Math Adventure",
  appleWebApp: { capable: true, title: "Math Adventure", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#FFC93C",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${khmer.variable}`} suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
