"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    name: "Brasshouse living room",
    alt: "Sunlit living room styled with brass sconces, a planter, and barware",
    src: "/images/brasshouse-cover.webp",
    srcSet: "/images/brasshouse-cover-480.webp 480w, /images/brasshouse-cover-800.webp 800w, /images/brasshouse-cover-1200.webp 1200w, /images/brasshouse-cover.webp 1584w",
  },
  {
    name: "Barware",
    alt: "Brushed brass ice bucket with ring handles",
    src: "/images/hero-barware-640.webp",
    srcSet: "/images/hero-barware-400.webp 400w, /images/hero-barware-640.webp 640w",
  },
  {
    name: "Wall décor",
    alt: "Ornate wall clock with Radha–Krishna artwork",
    src: "/images/hero-clock-640.webp",
    srcSet: "/images/hero-clock-400.webp 400w, /images/hero-clock-640.webp 640w",
  },
  {
    name: "Tea collection",
    alt: "Brass teapot and cups on a sunlit table",
    src: "/images/hero-tea-640.webp",
    srcSet: "/images/hero-tea-400.webp 400w, /images/hero-tea-640.webp 640w",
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

  return <div className="hero-image" role="group" aria-label="Featured collections"
    onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={() => setHovered(false)}>
    {slides.map(({ name, alt, src, srcSet }, index) => {
      if (index !== shown && index !== requested) return null;
      const first = index === 0;
      return <img key={name} className={first ? "hero-slide" : "hero-slide hero-slide-feature"}
        data-visible={index === shown} aria-hidden={index !== shown}
        src={src} srcSet={srcSet} sizes={first ? "100vw" : "(max-width: 790px) 100vw, 60vw"}
        alt={alt} width={first ? 1584 : 640} height={first ? 672 : 510}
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
