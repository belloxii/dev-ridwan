import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

import { ThemeProvider, themeInitScript } from "@/lib/theme";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ContentProvider } from "@/components/providers/ContentProvider";
import { Navigation } from "@/components/nav/Navigation";
import { MobileNavigation } from "@/components/nav/MobileNavigation";
import { getContent } from "@/lib/content/getContent";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const SITE_URL = "https://example.com";
const DESCRIPTION =
  "The professional life of a builder and product thinker, as a living social profile — projects, journey, skills and the things being built right now.";

/**
 * Async because the title, description and author all come from editable
 * content — a name change in `/me` has to reach the document head too, not just
 * the visible page.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  const title = `${profile.name} — Builder, Product Thinker & Technologist`;
  const description = profile.bio || DESCRIPTION;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s — ${profile.name}`,
    },
    description,
    applicationName: `${profile.name} · Profile`,
    authors: [{ name: profile.name }],
    keywords: [
      profile.name,
      "builder",
      "product thinker",
      "technologist",
      "software",
      "portfolio",
      "projects",
    ],
    openGraph: {
      type: "profile",
      title,
      description,
      siteName: `${profile.name} · Profile`,
      url: SITE_URL,
      images: [{ url: "/assets/og.svg", width: 1200, height: 630, alt: `${profile.name} — profile` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/assets/og.svg"],
    },
    icons: {
      icon: [{ url: "/assets/favicon.svg", type: "image/svg+xml" }],
      shortcut: ["/assets/favicon.svg"],
      apple: [{ url: "/assets/favicon.svg" }],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafb" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b10" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();

  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`} suppressHydrationWarning>
      <head>
        {/* Set theme before paint to avoid a flash of the wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Motion components render hidden until they animate in; without JS,
            reveal everything so the page stays fully readable. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen bg-bg text-text antialiased">
        <ThemeProvider>
          <MotionProvider>
            <ContentProvider content={content}>
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-text focus:card-shadow"
              >
                Skip to content
              </a>

              <Navigation />

              <main id="main">{children}</main>

              <MobileNavigation />
            </ContentProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
