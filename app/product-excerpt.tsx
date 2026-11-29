"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function ProductExcerpt({ description, name, href }: { description: string; name: string; href: string }) {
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
  }, [description]);

  return <div className="product-excerpt">
    <p ref={text}>{description}</p>
    {isClipped && <Link className="text-link" href={href} aria-label={"More about " + name}>More</Link>}
  </div>;
}
