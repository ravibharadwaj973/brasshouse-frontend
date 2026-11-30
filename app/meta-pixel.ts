type PixelQueue = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  push?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: PixelQueue;
    _fbq?: PixelQueue;
  }
}

const configuredId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";
export const metaPixelId = /^\d{5,30}$/.test(configuredId) ? configuredId : "";
export type AdChoice = "allow" | "decline";
export const adChoiceKey = "brasshouse-ad-measurement";
let inMemoryChoice: AdChoice | undefined;
let initialized = false;
const recordedOrders = new Set<string>();

export function adChoice() {
  try {
    const value = window.localStorage.getItem(adChoiceKey);
    if (value === "allow" || value === "decline") return value;
    return undefined;
  } catch {
    return inMemoryChoice;
  }
}

export function saveAdChoice(choice: AdChoice) {
  inMemoryChoice = choice;
  try { window.localStorage.setItem(adChoiceKey, choice); } catch {}
  syncPixelConsent(choice);
}

export function syncPixelConsent(choice: AdChoice | undefined) {
  try { window.fbq?.("consent", choice === "allow" ? "grant" : "revoke"); } catch {}
}

function loadPixel() {
  if (!window.fbq) {
    const pixel: PixelQueue = (...args) => {
      if (pixel.callMethod) pixel.callMethod(...args);
      else pixel.queue?.push(args);
    };
    pixel.queue = [];
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    pixel.disablePushState = true;
    window.fbq = window._fbq = pixel;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  if (!initialized) {
    window.fbq("set", "autoConfig", false, metaPixelId);
    window.fbq("init", metaPixelId);
    initialized = true;
  }
  return window.fbq;
}

type CartContent = { id: string; quantity: number };

function track(event: "PageView" | "AddToCart" | "Purchase", data?: Record<string, unknown>, eventId?: string) {
  if (!metaPixelId || typeof window === "undefined" || adChoice() !== "allow") return false;
  try {
    const pixel = loadPixel();
    if (eventId) pixel("track", event, data, { eventID: eventId });
    else if (data) pixel("track", event, data);
    else pixel("track", event);
    return true;
  } catch {
    return false;
  }
}

export function trackPageView() {
  return track("PageView");
}

export function trackAddToCart(id: string, price: number) {
  track("AddToCart", { currency: "INR", value: price, content_type: "product", content_ids: [id], contents: [{ id, quantity: 1 }] });
}

export function trackPurchase(orderId: string, total: number, items: CartContent[]) {
  if (!metaPixelId || typeof window === "undefined" || recordedOrders.has(orderId)) return;
  const key = "brasshouse-meta-purchase:" + orderId;
  try {
    if (window.sessionStorage.getItem(key)) return;
  } catch {}
  const quantities = new Map<string, number>();
  for (const { id, quantity } of items) quantities.set(id, (quantities.get(id) ?? 0) + quantity);
  if (track("Purchase", {
    currency: "INR", value: total, content_type: "product",
    content_ids: [...quantities.keys()],
    contents: [...quantities].map(([id, quantity]) => ({ id, quantity })),
    num_items: items.reduce((count, item) => count + item.quantity, 0),
  }, orderId)) {
    recordedOrders.add(orderId);
    try { window.sessionStorage.setItem(key, "1"); } catch {}
  }
}
