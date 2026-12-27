import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import IntroPlayer from "@/components/IntroPlayer";
import { SITE_URL } from "@/lib/content";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const title = "Rohit Kumar Singh, Technical Project Manager, Data & AI";
const description =
  "6+ years in IT. I lead 12 to 15 engineers on data and AI projects for US Fortune 500 clients, and build AI agents that 100 to 150 colleagues use.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fedca8",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s, Rohit Kumar Singh" },
  description,
  authors: [{ name: "Rohit Kumar Singh" }],
  openGraph: { title, description, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <div className="wallpaper" aria-hidden />
        <IntroPlayer />
        <main className="flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}
