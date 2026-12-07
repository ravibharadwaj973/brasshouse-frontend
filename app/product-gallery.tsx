"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { getCardImageUrl, getProductVideoUrl, productImage, type Product } from "./api";

function GalleryArrows({ previous, next, item = "photo" }: { previous: () => void; next: () => void; item?: "photo" | "media" }) {
  return <>
    <button className="product-photo-arrow previous" type="button" aria-label={"Previous " + item} onClick={previous}><span aria-hidden="true">‹</span></button>
    <button className="product-photo-arrow next" type="button" aria-label={"Next " + item} onClick={next}><span aria-hidden="true">›</span></button>
  </>;
}

export default function ProductGallery({ product, previewHref, variantPhoto }: {
  product: Product;
  previewHref?: string;
  variantPhoto?: { url: string; label: string };
}) {
  const [selected, setSelected] = useState<number>();
  const cardTrack = useRef<HTMLAnchorElement>(null);
  const preferred = productImage(variantPhoto?.url ?? "");
  const media = (product.media ?? [])
    .map(({ kind, url }) => ({ kind, url: productImage(url) }))
    .filter(({ kind, url }) => url && (kind === "image" || url.startsWith("https://")));
  const cover = productImage(product.image);
  if (cover && !media.some(({ kind, url }) => kind === "image" && url === cover)) {
    media.push({ kind: "image", url: cover });
  }
  if (previewHref) {
    const photos = [...new Set([cover, ...media.filter(({ kind }) => kind === "image").map(({ url }) => url)].filter(Boolean))];
    const current = selected !== undefined && photos[selected] ? selected : 0;

    function selectPhoto(index: number) {
      const track = cardTrack.current;
      if (track) track.scrollTo({ left: index * track.clientWidth });
    }

    function step(direction: number) {
      selectPhoto((current + direction + photos.length) % photos.length);
    }

    return <div className="product-card-gallery">
      <Link ref={cardTrack} className="product-image product-cover" data-multiple={photos.length > 1}
        href={previewHref} aria-label={"View " + product.name} draggable={false}
        onScroll={(event) => {
          const { clientWidth, scrollLeft } = event.currentTarget;
          if (clientWidth) setSelected(Math.max(0, Math.min(photos.length - 1, Math.round(scrollLeft / clientWidth))));
        }}>
        {photos.map((photo) => <img key={photo} src={getCardImageUrl(photo)} alt="" loading="lazy" decoding="async" draggable={false}/>)}
      </Link>
      {photos.length > 1 && <div className="product-card-controls" role="group" aria-label={"Photos for " + product.name}>
        <button className="product-photo-arrow previous" type="button" aria-label={"Previous photo of " + product.name} onClick={() => step(-1)}>
          <span aria-hidden="true">‹</span>
        </button>
        <div className="product-photo-dots">
          {photos.map((photo, index) => <button key={photo} type="button" aria-label={"View photo " + (index + 1) + " of " + photos.length}
            aria-pressed={index === current} onClick={() => selectPhoto(index)}/>)}
        </div>
        <button className="product-photo-arrow next" type="button" aria-label={"Next photo of " + product.name} onClick={() => step(1)}>
          <span aria-hidden="true">›</span>
        </button>
        <span className="product-photo-status" role="status">{selected !== undefined && "Photo " + (current + 1) + " of " + photos.length}</span>
      </div>}
    </div>;
  }
  const gallery = preferred ? [{ kind: "image" as const, url: preferred },
    ...media.filter(({ kind, url }) => kind !== "image" || url !== preferred)] : media;
  return <DetailGallery productName={product.name} gallery={gallery} variantUrl={preferred} variantLabel={variantPhoto?.label}/>;
}

function DetailGallery({ productName, gallery, variantUrl, variantLabel }: {
  productName: string;
  gallery: NonNullable<Product["media"]>;
  variantUrl: string;
  variantLabel?: string;
}) {
  const [selected, setSelected] = useState<number>();
  const viewer = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const photoIndices = gallery.flatMap(({ kind }, index) => kind === "image" ? [index] : []);
  const shown = selected !== undefined && gallery[selected] ? selected : 0;
  const current = gallery[shown];
  const multiple = gallery.length > 1;
  const photoNumber = photoIndices.indexOf(shown) + 1;
  const caption = photoNumber ? "Photo " + photoNumber + " of " + photoIndices.length : "";

  function select(index: number) {
    const row = track.current;
    const slide = row?.children.item(index);
    if (row && slide instanceof HTMLElement) row.scrollLeft = slide.offsetLeft;
    setSelected(index);
  }

  function syncSelection(row: HTMLDivElement) {
    const second = row.children.item(1);
    if (!(second instanceof HTMLElement) || !second.offsetLeft) return;
    const index = Math.round(row.scrollLeft / second.offsetLeft);
    setSelected(Math.max(0, Math.min(gallery.length - 1, index)));
  }

  function step(direction: number) {
    if (!multiple) return;
    select((shown + direction + gallery.length) % gallery.length);
  }

  function stepPhoto(direction: number) {
    select(photoIndices[(photoNumber - 1 + direction + photoIndices.length) % photoIndices.length]);
  }

  function handleArrows(event: KeyboardEvent<HTMLElement>) {
    if (!multiple || event.target instanceof HTMLVideoElement || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
    track.current?.focus({ preventScroll: true });
  }

  const photoAlt = current?.url === variantUrl && variantLabel ? productName + " · " + variantLabel : productName;
  return <div className="product-gallery" data-multiple={multiple}>
    <div ref={track} className="detail-gallery-track" tabIndex={-1}
      onScroll={(event) => syncSelection(event.currentTarget)} onKeyDown={handleArrows}>
      {gallery.map(({ kind, url }, index) => {
        const active = index === shown;
        return <div key={index} className="product-image detail-gallery-stage">
          {kind === "video" ? active
            ? <ProductVideo key={url} url={url} productName={productName}/>
            : <button className="detail-gallery-photo detail-gallery-video" type="button" tabIndex={-1}
                aria-label={"Show video " + (index + 1)} onClick={() => select(index)}>▶</button>
            : <button className="detail-gallery-photo" type="button" tabIndex={active ? 0 : -1}
                aria-label={active ? "Enlarge " + photoAlt + " · " + caption : "Show photo at position " + (index + 1)}
                onClick={() => { if (active) viewer.current?.showModal(); else select(index); }}>
                <img src={url} alt={active ? photoAlt : ""} draggable={false} decoding="async" loading={active ? "eager" : "lazy"}/>
                {active && <span className="detail-gallery-enlarge" aria-hidden="true">⤢</span>}
              </button>}
          {active && multiple && <GalleryArrows item="media" previous={() => step(-1)} next={() => step(1)}/>}
        </div>;
      })}
    </div>
    {gallery.length > 1 && <div className="gallery-controls" role="group" aria-label={"Media for " + productName}>
      {gallery.map(({ kind, url }, index) => <button type="button" key={index} className="gallery-item"
        aria-pressed={index === shown} aria-label={"View " + (kind === "image" ? "photo" : "video") + " at position " + (index + 1)}
        onClick={() => select(index)}>
        {kind === "image" ? <img src={getCardImageUrl(url)} alt="" loading="lazy"/> : <span>Video</span>}
      </button>)}
    </div>}
    {current?.kind === "image" && <GalleryViewer viewer={viewer} src={current.url} alt={photoAlt}
      productName={productName} caption={caption} step={photoIndices.length > 1 ? stepPhoto : undefined}/>}
  </div>;
}

function ProductVideo({ url, productName }: { url: string; productName: string }) {
  const [useOriginal, setUseOriginal] = useState(false);
  const optimizedUrl = getProductVideoUrl(url);
  return <video src={useOriginal ? url : optimizedUrl} controls playsInline preload="metadata"
    aria-label={productName + " video"}
    onError={() => { if (optimizedUrl !== url) setUseOriginal(true); }}/>;
}

type Point = { x: number; y: number };
type PhotoView = Point & { scale: number };
const center: Point = { x: 0, y: 0 };
const normalView: PhotoView = { ...center, scale: 1 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function GalleryViewer({ viewer, src, alt, productName, caption, step }: {
  viewer: React.RefObject<HTMLDialogElement | null>;
  src: string;
  alt: string;
  productName: string;
  caption: string;
  step?: (direction: number) => void;
}) {
  const photo = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState(normalView);
  const current = useRef(normalView);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<{ point: Point; distance: number; view: PhotoView } | null>(null);
  const moved = useRef(false);
  const pinched = useRef(false);

  function apply(next: PhotoView) {
    const image = photo.current;
    const area = stage.current;
    if (image?.naturalWidth && area) {
      const fit = Math.min(area.clientWidth / image.naturalWidth, area.clientHeight / image.naturalHeight);
      const maxX = Math.max(0, (image.naturalWidth * fit * next.scale - area.clientWidth) / 2);
      const maxY = Math.max(0, (image.naturalHeight * fit * next.scale - area.clientHeight) / 2);
      next = { ...next, x: clamp(next.x, -maxX, maxX), y: clamp(next.y, -maxY, maxY) };
    }
    current.current = next;
    setView(next);
  }

  function pointAt(clientX: number, clientY: number) {
    const bounds = stage.current?.getBoundingClientRect();
    return bounds ? { x: clientX - bounds.left - bounds.width / 2, y: clientY - bounds.top - bounds.height / 2 } : center;
  }
  function pointerPair() {
    const [first, second] = pointers.current.values();
    if (!first) return;
    if (!second) return { point: first, distance: 0 };
    return {
      point: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
      distance: Math.hypot(first.x - second.x, first.y - second.y),
    };
  }
  function startGesture() {
    const pair = pointerPair();
    gesture.current = pair ? { ...pair, view: current.current } : null;
  }
  function zoomAt(scale: number, point: Point, base = current.current, anchor = point) {
    if (scale === 1) { apply(normalView); return; }
    const ratio = scale / base.scale;
    apply({ scale, x: point.x - (anchor.x - base.x) * ratio, y: point.y - (anchor.y - base.y) * ratio });
  }
  function reset() {
    pointers.current.clear();
    gesture.current = null;
    apply(normalView);
  }
  function navigate(direction: number) {
    if (!step) return;
    reset();
    step(direction);
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || pointers.current.size >= 2) return;
    if (!pointers.current.size) {
      moved.current = false;
      pinched.current = false;
    }
    pointers.current.set(event.pointerId, pointAt(event.clientX, event.clientY));
    if (pointers.current.size === 2) {
      moved.current = true;
      pinched.current = true;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    startGesture();
  }
  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (!start || !pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, pointAt(event.clientX, event.clientY));
    const pair = pointerPair();
    if (!pair) return;
    const dx = pair.point.x - start.point.x;
    const dy = pair.point.y - start.point.y;
    if (Math.hypot(dx, dy) >= 8) moved.current = true;
    if (start.distance && pointers.current.size === 2) {
      zoomAt(clamp(start.view.scale * pair.distance / start.distance, 1, 4), pair.point, start.view, start.point);
    } else if (start.view.scale > 1) {
      apply({ ...start.view, x: start.view.x + dx, y: start.view.y + dy });
    }
  }
  function pointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    const start = gesture.current;
    const end = pointAt(event.clientX, event.clientY);
    if (step && start && start.view.scale === 1 && !pinched.current && pointers.current.size === 1) {
      const dx = end.x - start.point.x;
      const dy = end.y - start.point.y;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        moved.current = true;
        navigate(dx < 0 ? 1 : -1);
      }
    }
    pointers.current.delete(event.pointerId);
    startGesture();
  }
  const zoomLabel = view.scale > 1 ? "Reset zoom" : "Zoom in";
  function toggleZoom(point: Point) {
    zoomAt(current.current.scale > 1 ? 1 : 2, point);
  }

  return <dialog ref={viewer} className="gallery-viewer" aria-label={productName + " photo viewer"} onClose={reset}
    onKeyDown={(event) => {
      if (!step || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      navigate(event.key === "ArrowRight" ? 1 : -1);
    }} onClick={(event) => { if (event.target === event.currentTarget) viewer.current?.close(); }}>
    <div className="gallery-viewer-header">
      <span role="status">{caption}</span>
      <div className="gallery-viewer-actions">
        <button className="icon-button" type="button" aria-label={zoomLabel} title={zoomLabel} onClick={() => toggleZoom(center)}>{view.scale > 1 ? "−" : "+"}</button>
        <button className="icon-button" type="button" aria-label="Close photo viewer" onClick={() => viewer.current?.close()}>×</button>
      </div>
    </div>
    <button ref={stage} className="gallery-viewer-photo" type="button" aria-label={zoomLabel + " on " + alt} data-zoomed={view.scale > 1}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
      onPointerCancel={(event) => { pointers.current.delete(event.pointerId); moved.current = true; startGesture(); }}
      onClick={(event) => {
        if (event.detail !== 0 && moved.current) return;
        toggleZoom(event.detail === 0 ? center : pointAt(event.clientX, event.clientY));
      }}>
      <img ref={photo} src={src} alt={alt} draggable={false} style={{ transform: "translate(" + view.x + "px," + view.y + "px) scale(" + view.scale + ")" }}/>
    </button>
    {step && <GalleryArrows previous={() => navigate(-1)} next={() => navigate(1)}/>}
  </dialog>;
}
