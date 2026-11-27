export const categories = ["Serveware", "Drinkware", "Puja", "Home & gifting"] as const;
export type Category = typeof categories[number];

export type ProductInput = {
  name: string;
  category: Category;
  description: string;
  price: number;
  stock: number;
  image: string;
  active: boolean;
};
export type Product = ProductInput & { id: string };

export type Customer = {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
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
