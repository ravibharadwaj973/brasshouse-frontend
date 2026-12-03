import type { Metadata } from "next";
import { Suspense } from "react";
import VisitAnalytics from "./visit-analytics";
import AdPreferences from "./ad-preferences";
import { WhatsAppLink } from "./shopping-info";
import "./store.css";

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
    images: site ? [{ url: "/images/brasshouse-cover.webp", alt: "Sunlit living room styled with brass sconces, a planter, and barware", width: 1584, height: 672 }] : [],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}<WhatsAppLink floating/><AdPreferences/>
    <Suspense fallback={null}><VisitAnalytics/></Suspense>
  </body></html>;
}
