import Link from "next/link";
import Storefront from "./storefront";

export default function Page() {
  return <Storefront homeHero={
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-image">
        <img src="/images/brasshouse-cover.webp"
          srcSet="/images/brasshouse-cover-480.webp 480w, /images/brasshouse-cover-800.webp 800w, /images/brasshouse-cover-1200.webp 1200w, /images/brasshouse-cover.webp 1584w"
          sizes="100vw" alt="Sunlit living room styled with brass sconces, a planter, and barware"
          width={1584} height={672} loading="eager" fetchPriority="high"/>
      </div>
      <div className="hero-copy">
        <p className="eyebrow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
            <path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>
          </svg>
          THE BRASS COLLECTION
        </p>
        <h1 id="hero-title">A little brass.<br/><em>A lot of warmth.</em></h1>
        <p>Brass pieces for the way you gather, give, and make a home.</p>
        <Link className="button button-gold" href="/products">Shop the collection</Link>
      </div>
    </section>
  }/>;
}
