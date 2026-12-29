import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://sleekcart.vercel.app").replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [
        "/admin",
        "/account",
        "/checkout",
        "/cart",
        "/api/",
        "/orders",
        "/track-order",
        "/wishlist",
      ],
    },
    sitemap: base + "/sitemap.xml",
    host: base,
  };
}
