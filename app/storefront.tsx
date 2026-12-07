import type { ReactNode } from "react";
import Shop from "./shop";

function socialUrl(value: string | undefined) {
  try {
    const url = new URL(value || "");
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export default function Storefront({ about, productId, catalogCategory, homeHero }: {
  about?: ReactNode; productId?: string; catalogCategory?: string; homeHero?: ReactNode;
}) {
  return <Shop
    about={about}
    productId={productId}
    catalogCategory={catalogCategory}
    homeHero={homeHero}
    instagram={socialUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL)}
    facebook={socialUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL)}
  />;
}
