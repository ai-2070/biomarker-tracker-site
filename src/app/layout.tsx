import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Kode_Mono } from "next/font/google";
import { SITE } from "@/site";
import { SITE_URL } from "@/site-url";
import "./globals.css";

/* The app's three faces. next/font downloads them at build time and serves
   them from this site, so a visit never touches a font service. */
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
});
const kode = Kode_Mono({ variable: "--font-kode", subsets: ["latin"], preload: false });

/* An unfunded open-source project is found through search or not at all, so the
   title and description say what people type: blood test tracker, biological
   age, PhenoAge, open source. */
export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "blood test tracker",
    "bloodwork tracker",
    "biomarker tracker",
    "lab results tracker",
    "biological age",
    "biological age calculator",
    "PhenoAge",
    "longevity",
    "open source health app",
    "local-first",
    "quantified self",
  ],
  authors: [{ name: SITE.maker.name, url: SITE.maker.url }],
  creator: SITE.maker.name,
  publisher: SITE.maker.name,
  category: "health",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    locale: "en_US",
    title: `${SITE.name}: ${SITE.headline}`,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name}: ${SITE.headline}`,
    description: SITE.description,
  },
  other: { "github:repository": SITE.repo },
};

export const viewport: Viewport = { themeColor: "#f4f6f7" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrument.variable} ${kode.variable} antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
