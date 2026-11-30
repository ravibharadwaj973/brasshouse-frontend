"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function ProductExcerpt({ description, shortDescription, name, href }: {
  description: string;
  shortDescription?: string;
  name: string;
  href: string;
}) {
  const short = shortDescription?.trim();
  const fallback = description.trim().replace(/\s+/g, " ");
  const truncated = !short && fallback.length > 160;
  const prefix = truncated ? fallback.slice(0, 159) : fallback;
  const boundary = prefix.lastIndexOf(" ");
  const excerpt = short || (truncated ? (boundary >= 120 ? prefix.slice(0, boundary) : prefix.trimEnd()) + "…" : fallback);
  const text = useRef<HTMLParagraphElement>(null);
  const [isClipped, setIsClipped] = useState(false);

  useEffect(() => {
    const paragraph = text.current;
    if (!paragraph) return;

    const measure = () => setIsClipped(paragraph.scrollHeight > paragraph.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(paragraph);
    measure();
    void document.fonts.ready.then(() => {
      if (text.current === paragraph) measure();
    });
    return () => observer.disconnect();
  }, [excerpt]);

  return <div className="product-excerpt">
    <p ref={text}>{excerpt}</p>
    {(truncated || isClipped) && <Link className="text-link" href={href} aria-label={"More about " + name}>More</Link>}
  </div>;
}
