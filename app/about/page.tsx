import type { Metadata } from "next";
import Link from "next/link";
import Storefront from "../storefront";
import "./about.css";

const title = "About Brasshouse | Brass for the home";
const description = "Meet Brasshouse, a home and lifestyle brand inspired by the warmth of pital. Discover our lighting, wall décor, planters, barware and tableware.";

export const metadata: Metadata = {
  title,
  description,
  alternates: process.env.NEXT_PUBLIC_SITE_URL ? { canonical: "/about" } : undefined,
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Brasshouse",
    images: process.env.NEXT_PUBLIC_SITE_URL ? [{ url: "/images/hero.webp", alt: "Brass vessels and a lit diya in warm sunlight" }] : [],
  },
};

export default function AboutPage() {
  return <Storefront about={<article className="about-page" aria-labelledby="about-title">
    <header className="about-hero">
      <div className="wrap about-hero-inner">
        <div className="about-intro">
          <h1 id="about-title">About Brasshouse</h1>
          <p className="about-lead">Brasshouse is a home and lifestyle brand built around the warmth of brass, also known as <em>pital</em>.</p>
          <p>Our collection brings together lighting, wall décor, barware, tableware, planters and decorative pieces for everyday use and gifting. Smooth curves and brushed finishes sit alongside raised floral details, openwork patterns and the soft sheen of antique brass.</p>
        </div>
        <div className="about-hero-image"><img src="/images/hero.webp" alt="Brass vessels and a lit diya catching the sunlight" fetchPriority="high"/></div>
      </div>
    </header>

    <div className="wrap about-body">
      <nav className="about-nav" aria-label="On this page">
        <a href="#lighting">Lighting</a>
        <a href="#interiors">Walls and interiors</a>
        <a href="#barware-tableware">Barware and tableware</a>
      </nav>
      <div className="about-sections">
        <section id="lighting" aria-labelledby="lighting-title">
          <h2 id="lighting-title">Lighting</h2>
          <p>Our lighting collection includes table lamps for reading corners, floor lamps for living spaces, and wall sconces for hallways and bedsides. A table lamp with a scalloped fabric shade and beaded fringe casts a warm glow over an open book.</p>
          <p>A tall floor lamp with a flared woven shade softens the light around an armchair. A wall sconce with an ornate backplate adds detail to the room even when it’s switched off.</p>
        </section>
        <section id="interiors" aria-labelledby="interiors-title">
          <h2 id="interiors-title">Walls and interiors</h2>
          <p>Nature and Indian devotional art shape our wall décor. The Tree of Life design features curling branches, birds and exposed roots. Layered filigree and botanical wall sculptures use openwork, ribbed leaves and hammered details to create depth.</p>
          <p>The Radha–Krishna wall clock pairs colorful artwork with an ornate frame and bright white hands that are easy to see from across the room. Brushed brass planters bring a quieter accent to shelves, side tables and windowsills.</p>
        </section>
        <section id="barware-tableware" aria-labelledby="barware-title">
          <h2 id="barware-title">Barware and tableware</h2>
          <p>Our floral barware collection brings a coordinated pattern to cocktail shakers, jiggers, strainers, coupes, tumblers and serving accessories.</p>
          <p>On our branch-stem wine glasses, twisted brass branches wrap around the bowls and extend into round bases. The glasses come as a pair in a fitted gift box for housewarmings and celebrations.</p>
        </section>
      </div>
    </div>

    <section className="about-close" aria-labelledby="about-close-title">
      <div className="wrap">
        <h2 id="about-close-title">Brass for everyday moments</h2>
        <p>The way brass catches the light connects these different styles. You’ll find pieces for a favorite reading spot, a table set for guests, or a gift for someone’s home.</p>
        <Link className="button button-gold" href="/products">Browse the shop</Link>
      </div>
    </section>
  </article>}/>;
}
