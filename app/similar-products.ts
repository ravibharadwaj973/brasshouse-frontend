import type { Product } from "./api";

const categoryKey = (name?: string) => name?.trim().replace(/\s+/g, " ").toLowerCase() ?? "";

export function similarProducts(product: Product, catalog: Product[]) {
  const category = categoryKey(product.category);
  const subcategory = categoryKey(product.subcategory);
  if (!category || !subcategory) return [];

  return catalog.filter((item) =>
    item.id !== product.id && item.active && item.stock > 0 &&
    categoryKey(item.category) === category &&
    categoryKey(item.subcategory) === subcategory,
  ).slice(0, 4);
}
