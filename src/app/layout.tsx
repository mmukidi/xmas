import type { Metadata, Viewport } from "next";
import { EVENT_CONFIG, getSiteUrl } from "@/config/event";
import { assetPath } from "@/lib/assets";
import "./globals.css";

const siteUrl = getSiteUrl();
const ogImageUrl = `${siteUrl}/images/og-card.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT_CONFIG.title} | Invitation & RSVP`,
  description: `${EVENT_CONFIG.subtitle} — ${EVENT_CONFIG.dateDisplay} at ${EVENT_CONFIG.venue.name}. Open your holiday card and RSVP.`,
  icons: {
    icon: assetPath("/icon.png"),
    apple: assetPath("/icon.png"),
  },
  openGraph: {
    type: "website",
    title: EVENT_CONFIG.title,
    description: `You're invited by ${EVENT_CONFIG.hosts} • ${EVENT_CONFIG.dateDisplay} • ${EVENT_CONFIG.timeDisplay}. Tap to open your card & RSVP.`,
    siteName: EVENT_CONFIG.title,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: EVENT_CONFIG.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: EVENT_CONFIG.title,
    description: `${EVENT_CONFIG.dateDisplay} • ${EVENT_CONFIG.venue.name}. Tap to open your Christmas invitation & RSVP.`,
    images: [ogImageUrl],
  },
};

export const viewport: Viewport = {
  themeColor: "#040f0a",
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
          href={assetPath("/images/hero-conservatory.jpg")}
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
