import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl = "https://rizalheritage.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Rizal Heritage — Handmade Heritage Furniture & Craft",
    template: "%s — Rizal Heritage",
  },
  description:
    "Rizal Heritage is a heritage furniture and craft house from Central Java, making hand-carved teak furniture, brass decor, and traditional textile pieces. Browse the catalog and order via WhatsApp.",
  keywords: [
    "heritage furniture",
    "teak furniture Indonesia",
    "handmade wood craft",
    "Jepara furniture",
    "batik decor",
  ],
  openGraph: {
    title: "Rizal Heritage — Handmade Heritage Furniture & Craft",
    description:
      "Hand-carved teak furniture and traditional craft, made by artisan workshops in Central Java.",
    url: siteUrl,
    siteName: "Rizal Heritage",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rizal Heritage — Handmade Heritage Furniture & Craft",
    description:
      "Hand-carved teak furniture and traditional craft, made by artisan workshops in Central Java.",
  },
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Rizal Heritage",
    url: siteUrl,
    description:
      "Heritage furniture and craft house from Central Java, Indonesia.",
  };

  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} ${plexMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] bg-brass text-canvas px-4 py-2 text-sm font-medium"
        >
          Skip to content
        </a>
        <Providers>
          <Navbar />
          <main id="main-content">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
