import { db } from "@/lib/db";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://sleekcart.vercel.app").replace(/\/$/, "");
  const [products, categories] = await Promise.all([
    db.product.findMany({ select: { slug: true, createdAt: true }, where: { demo: false } }),
    db.category.findMany({ select: { name: true } }),
  ]);
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: base + "/shop", lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: base + "/categories", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: base + "/about", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: base + "/contact", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: base + "/faq", lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
  return [
    ...pages,
    ...categories.map((category) => ({
      url: base + "/shop?category=" + encodeURIComponent(category.name),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: base + "/product/" + product.slug,
      lastModified: product.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
