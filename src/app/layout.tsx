import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import IntroPlayer from "@/components/IntroPlayer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const title = "Rohit Kumar Singh, Project Manager, Data & AI";
const description =
  "I run data and AI projects for US Fortune 500 clients at phData, and build the AI agents that handle the reporting.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#420a3e",
};

export const metadata: Metadata = {
  title: { default: title, template: "%s, Rohit Kumar Singh" },
  description,
  authors: [{ name: "Rohit Kumar Singh" }],
  openGraph: { title, description, type: "website", locale: "en_US" },
  twitter: { card: "summary", title, description },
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
