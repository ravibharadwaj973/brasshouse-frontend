import type { Metadata } from "next";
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
    images: site ? [{ url: "/images/hero.webp", alt: "Brasshouse brass vessels and an oil lamp" }] : [],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
