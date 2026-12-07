"use client";

import { useEffect, useState } from "react";

const slides: { name: string; alt: string; src: string; srcSet: string; fullWidth?: boolean; position?: string }[] = [
  {
    name: "A shared meal",
    alt: "An Indian dining table set with brass thalis, bowls and tumblers for a shared meal",
    src: "/images/hero-pital-dining-900.webp",
    srcSet: "/images/hero-pital-dining-480.webp 480w, /images/hero-pital-dining-900.webp 900w",
    position: "center 68%",
  },
  {
    name: "Brass on the walls",
    alt: "Brass botanical wall art and sconces above a teak console in an Indian home",
    src: "/images/hero-pital-wall-900.webp",
    srcSet: "/images/hero-pital-wall-480.webp 480w, /images/hero-pital-wall-900.webp 900w",
    position: "center 38%",
  },
  {
    name: "Evening rituals",
    alt: "A lit brass diya and a brass bowl of marigolds in a sandstone courtyard",
    src: "/images/hero-pital-ritual-900.webp",
    srcSet: "/images/hero-pital-ritual-480.webp 480w, /images/hero-pital-ritual-900.webp 900w",
    position: "center 64%",
  },
  {
    name: "Brasshouse living room",
    alt: "Sunlit living room styled with brass sconces, a planter, and barware",
    src: "/images/brasshouse-cover.webp",
    srcSet: "/images/brasshouse-cover-480.webp 480w, /images/brasshouse-cover-800.webp 800w, /images/brasshouse-cover-1200.webp 1200w, /images/brasshouse-cover.webp 1584w",
    fullWidth: true,
  },
];

export default function HeroCarousel() {
  const [shown, setShown] = useState(0);
  const [requested, setRequested] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || hovered || shown !== requested) return;
    const timer = window.setTimeout(() => setRequested((shown + 1) % slides.length), 6500);
    return () => window.clearTimeout(timer);
  }, [hovered, playing, requested, shown]);

  return <div className="hero-image" role="group" aria-label="Pital in everyday life"
    onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={() => setHovered(false)}>
    {slides.map(({ name, alt, src, srcSet, fullWidth, position }, index) => {
      if (index !== shown && index !== requested) return null;
      const first = index === 0;
      return <img key={name} className={fullWidth ? "hero-slide" : "hero-slide hero-slide-feature"}
        data-visible={index === shown} aria-hidden={index !== shown}
        src={src} srcSet={srcSet} sizes={fullWidth ? "100vw" : "(max-width: 790px) 100vw, 60vw"}
        alt={alt} width={fullWidth ? 1584 : 900} height={fullWidth ? 672 : 600}
        style={position ? { objectPosition: position } : undefined}
        loading="eager" fetchPriority={first ? "high" : "low"}
        onLoad={() => { if (index === requested) setShown(index); }}
        onError={() => {
          if (requested !== index || shown === index) return;
          setRequested(shown);
          setPlaying(false);
        }}/>;
    })}
    <div className="hero-controls">
      <button type="button" className="hero-rotation" onClick={() => setPlaying((previous) => !previous)}
        aria-label={playing ? "Pause slideshow" : "Play slideshow"}>
        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M6 4h3v12H6zM11 4h3v12h-3z" : "M7 4l9 6-9 6z"}/>
        </svg>
      </button>
      {slides.map(({ name }, index) => <button key={name} type="button" className="hero-dot"
        aria-label={"Show slide " + (index + 1) + ": " + name} aria-current={index === shown ? "true" : undefined}
        onFocus={() => setPlaying(false)} onClick={() => { setPlaying(false); setRequested(index); }}/>)}
    </div>
  </div>;
}
