import type { Metadata } from "next";
import React from "react";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/data/tools";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "chainroll.art — 35mm Film & Creative Studio Tools",
    template: "%s",
  },
  description:
    "Minimal, browser-local 35mm film filters, film strips, 8-bit pixel art, seamless Instagram carousels, and color palettes. Zero uploads, zero servers.",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: "chainroll.art — 35mm Film & Creative Studio Tools",
    description:
      "100% browser-local 35mm film filters, film strips, pixel art converter, IG carousel splitter, and color palette extractor.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 675, alt: "chainroll.art — 35mm Film & Browser Art Studio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "chainroll.art — 35mm Film & Creative Studio Tools",
    description:
      "100% browser-local 35mm film filters, film strips, pixel art converter, IG carousel splitter, and color palette extractor.",
    images: ["/og-image.jpg"],
  },
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('chainroll-theme');
    if (t === 'dark' || (!t && !window.matchMedia('(prefers-color-scheme: light)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseClient =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-2411613746080133";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="google-adsense-account" content={adsenseClient} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-bg text-fg antialiased">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
