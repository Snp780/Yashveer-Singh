import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { money } from "@/lib/money";
import Buy from "@/components/Buy";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sleekcart.vercel.app").replace(/\\/$/, "");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!product) return { title: "Product not found" };

  const cleanDescription = product.description.replace(/\\s+/g, " ").trim();
  const description = cleanDescription
    ? cleanDescription.slice(0, 155)
    : `Explore ${product.name} in ${product.category.name} at SLEEK Sports & Fitness.`;
  const image = product.images[0];

  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} | SLEEK Sports & Fitness`,
      description,
      type: "website",
      url: `/product/${product.slug}`,
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: `${product.name} | SLEEK Sports & Fitness`,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function Product({ params }: Props) {
  const p = await db.product.findUnique({
    where: { slug: (await params).slug },
    include: { category: true },
  });
  if (!p) notFound();

  const related = await db.product.findMany({
    where: { categoryId: p.categoryId, id: { not: p.id } },
    take: 4,
  });

  // Publish Product rich-result data only for real catalogue items, never demo listings.
  const productStructuredData = !p.demo
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        description: p.description || `Explore ${p.name} in ${p.category.name} at SLEEK Sports & Fitness.`,
        category: p.category.name,
        brand: { "@type": "Brand", name: "SLEEK" },
        url: `${siteUrl}/product/${p.slug}`,
        ...(p.images.length ? { image: p.images } : {}),
        ...(p.price > 0
          ? {
              offers: {
                "@type": "Offer",
                url: `${siteUrl}/product/${p.slug}`,
                priceCurrency: "INR",
                price: (p.price / 100).toFixed(2),
                availability: p.stock > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
                seller: {
                  "@type": "Organization",
                  name: "SNP International – SLEEK",
                },
              },
            }
          : {}),
      }
    : null;

  return (
    <main className="wrap section">
      {productStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productStructuredData).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <div className="two">
        <div className="stack">
          {p.images.map((img, i) => (
            <img key={i} src={img} alt={`${p.name} - product image ${i + 1}`} style={{ width: "100%", maxHeight: 480, objectFit: "cover", borderRadius: 14 }} />
          ))}
        </div>
        <div className="stack">
          <div className="eyebrow">{p.category.name}</div>
          {p.demo && <span className="tag">DEMO PRODUCT</span>}
          <h1 className="heading">{p.name}</h1>
          <strong style={{ fontSize: 26 }}>{money(p.price)}</strong>
          <p>{p.description}</p>
          <p>{p.stock > 0 ? `${p.stock} available` : "Out of stock"}</p>
          <Buy id={p.id} stock={p.stock} />
          <h2>Specifications</h2>
          <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(p.specs, null, 2)}</pre>
          <p>Shipping and returns: see our policy pages. Final terms must be configured before launch.</p>
          <a className="btn secondary" href="/contact">Enquire about this product</a>
        </div>
      </div>
      <h2 className="heading" style={{ marginTop: 48 }}>Related products</h2>
      <div className="grid-products">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
    </main>
  );
}
