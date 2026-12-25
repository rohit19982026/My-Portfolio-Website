import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollProgress from "@/components/ScrollProgress";
import GrainOverlay from "@/components/effects/GrainOverlay";
import MagneticCursor from "@/components/cursor/MagneticCursor";
import SmoothScrollProvider from "@/components/scroll/SmoothScrollProvider";
import ScrollFlow from "@/components/scroll/ScrollFlow";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Rohit Kumar Singh, Technical Program / Project Manager",
  description:
    "I run data projects for Fortune 500 clients. The AI agents I built set up new projects, draft the weekly update and check the monthly billing.",
  keywords: [
    "Technical Program / Project Manager",
    "Data Delivery",
    "Data Platform Migration",
    "Snowflake",
    "Databricks",
    "AI Automation",
    "phData",
    "PSM I",
    "Claude Certified Architect",
    "ITIL",
    "Kolkata",
  ],
  authors: [{ name: "Rohit Kumar Singh" }],
  openGraph: {
    title: "Rohit Kumar Singh, Technical Program / Project Manager",
    description:
      "I run data projects for Fortune 500 clients. The AI agents I built set up new projects, draft the weekly update and check the monthly billing.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Rohit Kumar Singh, Technical Program / Project Manager",
    description:
      "I run data projects for Fortune 500 clients. The AI agents I built set up new projects, draft the weekly update and check the monthly billing.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${inter.variable} ${spaceGrotesk.variable} ${caveat.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased">
        {/* Anti-FOUC: applies a stored manual theme choice (from the
            toggle in ui/ThemeToggle.tsx) before first paint. Light is the
            site's fixed default — the no-stored-choice case needs no JS
            at all, since the bare `:root` values in globals.css already
            render light — so this only ever needs to act when localStorage
            holds an explicit "dark" override. It also switches the motion
            system on before first paint (unless reduced motion is asked
            for), so the hero's intro starts from its first frame. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){d.setAttribute('data-theme',t);}}catch(e){}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('flow-on');}}catch(e){}})();",
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <SmoothScrollProvider>
          <ScrollProgress />
          <ScrollFlow />
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none flex-1 relative z-[2]">{children}</main>
          <ScrollToTop />
        </SmoothScrollProvider>
        <GrainOverlay />
        <MagneticCursor />
      </body>
    </html>
  );
}
