import type { Metadata, Viewport } from "next";
import { EVENT_CONFIG, getSiteUrl } from "@/config/event";
import { assetPath } from "@/lib/assets";
import "./globals.css";

const siteUrl = getSiteUrl();
const ogImageUrl = `${siteUrl}/images/og-card.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT_CONFIG.title} | Dec 25 Invitation & RSVP`,
  description: `Join family & friends to celebrate Christmas at Manu & Minu's on Fri, Dec 25 (3–11 PM) at 104 Corapeake Way, Apex, NC 27539. Kids games, family games, food available with wine & drinks, plus music and dance!`,
  icons: {
    icon: assetPath("/icon.svg"),
    apple: assetPath("/icon.svg"),
  },
  openGraph: {
    type: "website",
    title: `🎄 ${EVENT_CONFIG.title} — Fri, Dec 25`,
    description: `Celebrate Christmas Day with family & friends from 3:00–11:00 PM at 104 Corapeake Way, Apex, NC! Kids games, family games, Veg & Non-Veg food with wine & drinks, plus music and dance. RSVP by Dec 20.`,
    siteName: EVENT_CONFIG.title,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "Christmas at Manu & Minu's — Friday, Dec 25, 3–11 PM in Apex, NC",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `🎄 ${EVENT_CONFIG.title} — Fri, Dec 25`,
    description: `Fri, Dec 25 • 3–11 PM • 104 Corapeake Way, Apex, NC. Kids games, family games, food with wine & drinks, music & dance. Tap to RSVP by Dec 20!`,
    images: [ogImageUrl],
  },
};

export const viewport: Viewport = {
  themeColor: "#5c080d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          as="image"
          href={assetPath("/images/barn-door.webp")}
        />
        <link
          rel="preload"
          as="image"
          href={assetPath("/images/manu-minu.jpg")}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#d6b267]/30 selection:text-[#fcf9f2]">
        {children}
      </body>
    </html>
  );
}
