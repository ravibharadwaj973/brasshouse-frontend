"use client";

import Link from "next/link";
import { useState } from "react";
import { productImage, type Product } from "./api";

export default function ProductGallery({ product, previewHref }: { product: Product; previewHref?: string }) {
  const [selected, setSelected] = useState<number>();
  const gallery = (product.media ?? [])
    .map(({ kind, url }) => ({ kind, url: productImage(url) }))
    .filter(({ kind, url }) => url && (kind === "image" || url.startsWith("https://")));
  const cover = productImage(product.image);
  if (cover && !gallery.some(({ kind, url }) => kind === "image" && url === cover)) {
    gallery.unshift({ kind: "image", url: cover });
  }
  if (previewHref) {
    const preview = cover || gallery.find(({ kind }) => kind === "image")?.url;
    return <Link className="product-image product-cover" href={previewHref} aria-label={"View " + product.name}>
      {preview && <img src={preview} alt="" loading="lazy"/>}
    </Link>;
  }
  const shown = selected !== undefined && gallery[selected] ? selected : gallery.findIndex(({ kind }) => kind === "image");
  const current = gallery[shown];
  return <div className="product-gallery">
    <div className="product-image">
      {current?.kind === "video"
        ? <video key={current.url} src={current.url} controls playsInline preload="none" aria-label={product.name + " video"}/>
        : current && <img src={current.url} alt={product.name} loading="lazy"/>}
    </div>
    {gallery.length > 1 && <div className="gallery-controls" role="group" aria-label={"Media for " + product.name}>
      {gallery.map(({ kind, url }, index) => <button type="button" key={index} className="gallery-item"
        aria-pressed={index === shown} aria-label={(kind === "image" ? "View photo " : "Play video ") + (index + 1)}
        onClick={() => setSelected(index)}>
        {kind === "image" ? <img src={url} alt="" loading="lazy"/> : <span>Video</span>}
      </button>)}
    </div>}
  </div>;
}
