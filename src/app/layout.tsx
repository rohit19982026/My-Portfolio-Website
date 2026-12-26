import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const title = "Rohit Kumar Singh, Project Manager, Data & AI";
const description =
  "I run data and AI projects for US Fortune 500 clients at phData, and build the AI agents that handle the reporting.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f1f2ee",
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
    <html lang="en" className={`${instrument.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <main className="flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}
