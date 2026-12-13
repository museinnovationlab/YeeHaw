import type { Metadata } from "next";
import {
  Bungee,
  Bungee_Shade,
  Space_Mono,
  Atkinson_Hyperlegible,
} from "next/font/google";
import "./globals.css";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SHARE_DESCRIPTION } from "@/lib/site";

// Brand typography (all free Google Fonts)
const bungee = Bungee({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bungee",
  display: "swap",
});
const bungeeShade = Bungee_Shade({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bungee-shade",
  display: "swap",
});
const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
  display: "swap",
});
const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

const TITLE = SITE_TITLE;

export const metadata: Metadata = {
  title: TITLE,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  // Defaults only: no canonical address or share URL here, since every page without its own would
  // claim to be the home page. Pages set theirs with pageMeta (lib/site.ts).
  alternates: {
    types: { "application/rss+xml": `${SITE_URL}/rss.xml` },
  },
  openGraph: {
    title: TITLE,
    description: SHARE_DESCRIPTION,
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SHARE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${bungee.variable} ${bungeeShade.variable} ${spaceMono.variable} ${atkinson.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
