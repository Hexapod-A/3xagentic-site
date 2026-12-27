import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/kit/Header";
import Footer from "@/components/kit/Footer";
import KitBehaviors from "@/components/kit/KitBehaviors";
import MotionLayer from "@/components/kit/MotionLayer";
import "./kit.css";
import "./globals.css";
import "./motion.css";

// Self-hosted fonts (no network at build time): Tomorrow for headings, IBM Plex Mono for labels and buttons.
// These are the Google Fonts files phones and Safari get on the kit demo (desktop Chrome gets a build with ~1% different widths).
const tomorrow = localFont({
  src: [
    { path: "./fonts/Tomorrow-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Tomorrow-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-tomorrow",
  display: "swap",
});
const plexMono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexMono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://3xagentic.xyz";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "3x Agentic", template: "%s – 3x Agentic" },
  description: "3x Agentic: AI automation and consulting.",
  applicationName: "3x Agentic",
  openGraph: { siteName: "3x Agentic", type: "website" },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${tomorrow.variable} ${plexMono.variable}`}>
      <body className="elementor-default elementor-kit-16 elementor-page elementor-template-full-width hello-elementor-default page page-template-elementor_header_footer wp-embed-responsive wp-singular wp-theme-hello-elementor">
        <a className="skip-link screen-reader-text" href="#content">Skip to content</a>
        <Header />
        <main id="content" style={{ display: "contents" }}>{children}</main>
        <Footer />
        <KitBehaviors />
        <MotionLayer />
        <Analytics />
      </body>
    </html>
  );
}
