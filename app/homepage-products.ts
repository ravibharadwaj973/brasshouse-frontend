import type { Product } from "./api";

export function homepageProducts(products: Product[], limit = 4) {
  const prioritized = [
    ...products.filter((product) => !product.bestseller),
    ...products.filter((product) => product.bestseller),
  ];
  const byCategory = new Map<string, Product>();
  for (const product of prioritized) {
    const category = product.category.trim().toLowerCase();
    if (!byCategory.has(category)) byCategory.set(category, product);
  }
  const diverse = [...byCategory.values()];
  const selected = new Set(diverse.map(({ id }) => id));
  return [...diverse, ...prioritized.filter(({ id }) => !selected.has(id))].slice(0, limit);
}
