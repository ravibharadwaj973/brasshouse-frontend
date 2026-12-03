import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  async rewrites() {
    const backend = process.env.BACKEND_URL?.trim().replace(/\/+$/, "") || "http://127.0.0.1:4000";
    return ["categories", "products", "orders", "delivery-address", "analytics", "product-photos/:id"].map((path) => ({
      source: "/api/" + path, destination: backend + "/api/" + path,
    }));
  },
};
export default config;
