export type CatalogCategory = { name: string; subcategories: string[] };
export type ProductMedia = { kind: "image" | "video"; url: string };
export type ProductVariant = {
  id: string;
  size?: string;
  design?: string;
  image?: string | null;
  price: number;
  originalPrice?: number | null;
  stock: number;
};

export type ProductInput = {
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  shortDescription?: string;
  size?: string;
  price: number;
  originalPrice?: number | null;
  bestseller?: boolean;
  stock: number;
  image: string;
  media?: ProductMedia[];
  variants?: ProductVariant[];
  displayPosition?: number | null;
  active: boolean;
};
export type Product = ProductInput & { id: string; salesPoints?: number; addedAt?: string };

export type DeliveryLocation = { latitude: number; longitude: number; accuracy: number };
export type DeliveryAddress = { address: string; city: string; state: string; pin: string };

export type Customer = {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  location?: DeliveryLocation;
};

export type OrderReceipt = { id: string; total: number; payment: "Cash on delivery" };

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export function money(amount: number) {
  return rupees.format(amount);
}

export const photoIdPattern = /^[a-f0-9]{64}\.webp$/;
const photoPrefix = "/api/product-photos/";
export function uploadedPhotoId(image: string) {
  const id = image.slice(photoPrefix.length);
  return image.startsWith(photoPrefix) && photoIdPattern.test(id) ? id : undefined;
}

export function productImage(image: string) {
  if (uploadedPhotoId(image)) return image;
  if (/^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(image)) return image;
  try {
    const url = new URL(image);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

export function getCardImageUrl(url: string) {
  const upload = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!s--|w_600,q_auto,f_auto\/)/;
  return url.replace(upload, "$1w_600,q_auto,f_auto/");
}

export function getProductVideoUrl(url: string) {
  const upload = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(?!s--|c_limit,h_960,w_720\/)([^?#]+)\.(?:mp4|webm)$/i;
  return url.replace(upload, "$1c_limit,h_960,w_720/f_mp4,q_auto:eco,vc_h264/$2.mp4");
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch("/api/" + path, { ...init, cache: "no-store" });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error || "The service is unavailable. Please try again.");
    if (response.status === 401) error.name = "Unauthorized";
    if (response.status === 409) error.name = "Conflict";
    throw error;
  }
  return data as T;
}
export function json(method: string, value: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) };
}
