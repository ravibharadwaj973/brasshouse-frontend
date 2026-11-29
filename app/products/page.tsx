import type { Metadata } from "next";
import Storefront from "../storefront";

export const metadata: Metadata = { title: "Products | Brasshouse" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const { category } = await searchParams;
  const initialCategory = typeof category === "string" ? category : "";
  return <Storefront key={initialCategory} catalogCategory={initialCategory}/>;
}
