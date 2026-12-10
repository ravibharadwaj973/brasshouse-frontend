"use client";

import { useEffect, useState } from "react";

const slides: { alt: string; src: string; srcSet: string; mobileSrcSet?: string; fullWidth?: boolean; position?: string }[] = [
  {
    alt: "Three rows of brass wall plaques with a round peacock-boat plaque at the center",
    src: "/images/hero-brass-wall-1584.webp",
    srcSet: "/images/hero-brass-wall-480.webp 480w, /images/hero-brass-wall-800.webp 800w, /images/hero-brass-wall-1200.webp 1200w, /images/hero-brass-wall-1584.webp 1584w",
    fullWidth: true,
    position: "right center",
  },
  {
    alt: "Radha–Krishna artwork and an ivory Roman numeral clock in an antique brass-tone frame",
    src: "/images/hero-radha-krishna-1584.webp",
    srcSet: "/images/hero-radha-krishna-1200.webp 1200w, /images/hero-radha-krishna-1584.webp 1584w",
    mobileSrcSet: "/images/hero-radha-krishna-mobile-480.webp 480w, /images/hero-radha-krishna-mobile-800.webp 800w",
    fullWidth: true,
    position: "right center",
  },
  {
    alt: "An Indian dining table set with brass thalis, bowls and tumblers for a shared meal",
    src: "/images/hero-pital-dining-900.webp",
    srcSet: "/images/hero-pital-dining-480.webp 480w, /images/hero-pital-dining-900.webp 900w",
    position: "center 68%",
  },
  {
    alt: "Brass botanical wall art and sconces above a teak console in an Indian home",
    src: "/images/hero-pital-wall-900.webp",
    srcSet: "/images/hero-pital-wall-480.webp 480w, /images/hero-pital-wall-900.webp 900w",
    position: "center 38%",
  },
  {
    alt: "A lit brass diya and a brass bowl of marigolds in a sandstone courtyard",
    src: "/images/hero-pital-ritual-900.webp",
    srcSet: "/images/hero-pital-ritual-480.webp 480w, /images/hero-pital-ritual-900.webp 900w",
    position: "center 64%",
  },
  {
    alt: "Sunlit living room styled with brass sconces, a planter, and barware",
    src: "/images/brasshouse-cover.webp",
    srcSet: "/images/brasshouse-cover-480.webp 480w, /images/brasshouse-cover-800.webp 800w, /images/brasshouse-cover-1200.webp 1200w, /images/brasshouse-cover.webp 1584w",
    fullWidth: true,
  },
];

export default function HeroCarousel() {
  const [shown, setShown] = useState(0);
  const [requested, setRequested] = useState(0);
  const [outgoing, setOutgoing] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setPlaying(!preference.matches);
      if (preference.matches) setOutgoing(undefined);
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || hovered || shown !== requested) return;
    const timer = window.setTimeout(() => setRequested((shown + 1) % slides.length), 1400);
    return () => window.clearTimeout(timer);
  }, [hovered, playing, requested, shown]);

  return <div className="hero-image" role="group" aria-label="Pital in everyday life"
    onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={() => setHovered(false)}>
    {slides.map(({ alt, src, srcSet, mobileSrcSet, fullWidth, position }, index) => {
      if (index !== shown && index !== requested && index !== outgoing) return null;
      const active = index === shown;
      const phase = active ? (outgoing === undefined ? "current" : "entering") : index === outgoing ? "leaving" : "loading";
      const photo = <img className={fullWidth ? "hero-slide" : "hero-slide hero-slide-feature"}
          data-visible={active}
          src={src} srcSet={srcSet} sizes={fullWidth ? "100vw" : "(max-width: 790px) 100vw, 60vw"}
          alt={alt} width={fullWidth ? 1584 : 900} height={fullWidth ? 672 : 600}
          style={position ? { objectPosition: position } : undefined}
          loading="eager" fetchPriority={index === 0 ? "high" : "low"}
          onLoad={() => {
            if (index !== requested || active) return;
            if (playing) setOutgoing(shown);
            setShown(index);
          }}
          onError={() => {
            if (requested !== index || active) return;
            setRequested(shown);
            setPlaying(false);
          }}/>;
      return <div key={src} className="hero-frame" data-phase={phase} aria-hidden={!active}
        onAnimationEnd={phase === "entering" ? () => setOutgoing(undefined) : undefined}>
        {mobileSrcSet ? <picture>
          <source media="(max-width: 790px)" srcSet={mobileSrcSet} sizes="100vw"/>
          {photo}
        </picture> : photo}
      </div>;
    })}
  </div>;
}
