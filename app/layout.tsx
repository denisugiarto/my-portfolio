import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import { LANG_BOOT_SCRIPT } from "@/lib/v4/i18n";
import { SITE_URL } from "@/lib/v4/site";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./fonts.css";
import "./globals.css";
import "./v4.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

const TITLE = "Deni Sugiarto — Full Stack Web Developer, Indonesia";
const DESCRIPTION =
  "Deni Sugiarto, full stack web developer (React, Next.js, FastAPI, PostgreSQL). 4+ years building web and mobile apps for teams in Singapore, New Zealand and the US.";
const OG_DESCRIPTION =
  "I make slow products fast. One analytics dashboard went from 20 s to 2 s. React, Next.js, FastAPI, PostgreSQL.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s — Deni Sugiarto",
  },
  description: DESCRIPTION,
  keywords: [
    "Deni Sugiarto",
    "Full stack web developer",
    "React",
    "Next.js",
    "FastAPI",
    "PostgreSQL",
    "TypeScript",
    "Remote developer Indonesia",
  ],
  authors: [{ name: "Deni Sugiarto", url: SITE_URL }],
  creator: "Deni Sugiarto",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    url: "/",
    siteName: "Deni Sugiarto",
    title: "Deni Sugiarto — Full Stack Web Developer",
    description: OG_DESCRIPTION,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Messy data in, fast apps out. Deni Sugiarto, full stack web developer.",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Deni Sugiarto — Full Stack Web Developer",
    description: OG_DESCRIPTION,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#E9E7E1",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-lang="en"
      className="v4-smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Display font (self-hosted subset, app/fonts.css): the 800 face renders the LCP headline. */}
        <link
          rel="preload"
          href="/fonts/bricolage-800-latin.v1.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT_SCRIPT }} />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body
        className={`${geist.className} ${geist.variable} ${geistMono.variable}`}
        suppressHydrationWarning
      >
        {/* Google Analytics - Deferred loading */}
        <GoogleAnalytics
          measurementId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS || ""}
        />

        {/* v4 is light-only and no live route uses React Query, so the old ThemeProvider and
            QueryProvider are not mounted (less JS before first paint). Files kept in components/. */}
        {children}
      </body>
    </html>
  );
}
