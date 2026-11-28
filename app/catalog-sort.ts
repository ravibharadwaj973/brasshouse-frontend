import type { Product } from "./api";

export const catalogSorts = {
  featured: "Featured",
  bestSellers: "Best sellers",
  newest: "Newest",
  priceLow: "Price: low to high",
  priceHigh: "Price: high to low",
  name: "Name: A to Z",
} as const;

export type CatalogSort = keyof typeof catalogSorts;

export function sortProducts(products: Product[], sort: CatalogSort) {
  switch (sort) {
    case "bestSellers": return [...products].sort((a, b) => (b.salesPoints ?? 0) - (a.salesPoints ?? 0));
    case "newest": return [...products].reverse().sort((a, b) => (b.addedAt ?? "").localeCompare(a.addedAt ?? ""));
    case "priceLow": return [...products].sort((a, b) => a.price - b.price);
    case "priceHigh": return [...products].sort((a, b) => b.price - a.price);
    case "name": return [...products].sort((a, b) => a.name.localeCompare(b.name));
    default: return products;
  }
}
