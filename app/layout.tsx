import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import VisitAnalytics from "./visit-analytics";
import AdPreferences from "./ad-preferences";
import { WhatsAppLink } from "./shopping-info";
import "./store.css";

const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-dm-sans" });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false, variable: "--font-playfair" });

const site = process.env.NEXT_PUBLIC_SITE_URL;
const description = "Brassware for your table, home and everyday rituals. Explore the Brasshouse collection and pay on delivery.";

export const metadata: Metadata = {
  title: "Brasshouse | Brassware for everyday rituals",
  description,
  metadataBase: site ? new URL(site) : undefined,
  openGraph: {
    title: "Brasshouse | Brassware for everyday rituals",
    description,
    type: "website",
    siteName: "Brasshouse",
    images: site ? [{ url: "/images/hero-brass-wall-1584.webp", alt: "Three rows of brass wall plaques with a round peacock-boat plaque at the center", width: 1584, height: 672 }] : [],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={dmSans.variable + " " + playfair.variable}><body>{children}<WhatsAppLink floating/><AdPreferences/>
    <Suspense fallback={null}><VisitAnalytics/></Suspense>
  </body></html>;
}
