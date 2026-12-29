import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { money } from "@/lib/money";
import Buy from "@/components/Buy";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!product) return { title: "Product not found" };
  const description = product.description.replace(/\s+/g, " ").slice(0, 155);
  const image = product.images[0];
  return {
    title: product.name,
    description: description || `Explore ${product.name} from SLEEK Sports & Fitness.`,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} | SLEEK`,
      description: description || `Shop ${product.name} at SLEEK.`,
      type: "website",
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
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

  return (
    <main className="wrap section">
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
