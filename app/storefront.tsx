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

export default function Storefront({ about }: { about?: ReactNode }) {
  return <Shop
    about={about}
    instagram={socialUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL)}
    facebook={socialUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL)}
  />;
}
