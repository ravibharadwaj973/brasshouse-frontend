"use client";

import Link from "next/link";
import { useState } from "react";
import { productImage, type Product } from "./api";

export default function ProductGallery({ product, previewHref, variantPhoto }: {
  product: Product;
  previewHref?: string;
  variantPhoto?: { url: string; label: string };
}) {
  const [selected, setSelected] = useState<number>();
  const preferred = productImage(variantPhoto?.url ?? "");
  const media = (product.media ?? [])
    .map(({ kind, url }) => ({ kind, url: productImage(url) }))
    .filter(({ kind, url }) => url && (kind === "image" || url.startsWith("https://")));
  const cover = productImage(product.image);
  if (cover && !media.some(({ kind, url }) => kind === "image" && url === cover)) {
    media.unshift({ kind: "image", url: cover });
  }
  if (previewHref) {
    const photos = [...new Set([cover, ...media.filter(({ kind }) => kind === "image").map(({ url }) => url)].filter(Boolean))];
    const current = selected !== undefined && photos[selected] ? selected : 0;
    function step(direction: number) {
      setSelected((previous) => {
        const index = previous !== undefined && photos[previous] ? previous : 0;
        return (index + direction + photos.length) % photos.length;
      });
    }

    return <div className="product-card-gallery">
      <Link className="product-image product-cover" href={previewHref} aria-label={"View " + product.name}>
        {photos[current] && <img src={photos[current]} alt="" loading="lazy"/>}
      </Link>
      {photos.length > 1 && <div role="group" aria-label={"Photos for " + product.name}>
        <button className="product-photo-arrow previous" type="button" aria-label={"Previous photo of " + product.name} onClick={() => step(-1)}>
          <span aria-hidden="true">‹</span>
        </button>
        <button className="product-photo-arrow next" type="button" aria-label={"Next photo of " + product.name} onClick={() => step(1)}>
          <span aria-hidden="true">›</span>
        </button>
        <div className="product-photo-dots">
          {photos.map((photo, index) => <button key={photo} type="button" aria-label={"View photo " + (index + 1) + " of " + photos.length}
            aria-pressed={index === current} onClick={() => setSelected(index)}/>)}
        </div>
        <span className="product-photo-status" role="status">{selected !== undefined && "Photo " + (current + 1) + " of " + photos.length}</span>
      </div>}
    </div>;
  }
  const gallery = preferred ? [{ kind: "image" as const, url: preferred },
    ...media.filter(({ kind, url }) => kind !== "image" || url !== preferred)] : media;
  const shown = selected !== undefined && gallery[selected] ? selected : gallery.findIndex(({ kind }) => kind === "image");
  const current = gallery[shown];
  return <div className="product-gallery">
    <div className="product-image">
      {current?.kind === "video"
        ? <video key={current.url} src={current.url} controls playsInline preload="none" aria-label={product.name + " video"}/>
        : current && <img src={current.url} alt={variantPhoto && current.url === preferred ? product.name + " · " + variantPhoto.label : product.name} loading="lazy"/>}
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
