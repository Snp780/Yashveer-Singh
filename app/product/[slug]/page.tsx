
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { money } from "@/lib/money";
import Buy from "@/components/Buy";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://sleekcart.vercel.app"
).replace(/\/$/, "");

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const product = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    return { title: "Product Not Found | SLEEK" };
  }

  const description =
    product.description?.replace(/\s+/g, " ").trim().slice(0, 155) ||
    `Explore ${product.name} in ${product.category.name} at SLEEK Sports & Fitness.`;

  const image = product.images[0];

  return {
    title: `${product.name} | SLEEK Sports & Fitness`,
    description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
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
  const { slug } = await params;

  const p = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!p) notFound();

  const related = await db.product.findMany({
    where: {
      categoryId: p.categoryId,
      id: { not: p.id },
    },
    take: 4,
  });

  const productSchema = !p.demo
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        description:
          p.description ||
          `Explore ${p.name} in ${p.category.name} at SLEEK Sports & Fitness.`,
        category: p.category.name,
        brand: {
          "@type": "Brand",
          name: "SLEEK",
        },
        url: `${siteUrl}/product/${p.slug}`,
        ...(p.images.length ? { image: p.images } : {}),
        ...(p.price > 0
          ? {
              offers: {
                "@type": "Offer",
                url: `${siteUrl}/product/${p.slug}`,
                priceCurrency: "INR",
                price: (p.price / 100).toFixed(2),
                availability:
                  p.stock > 0
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                seller: {
                  "@type": "Organization",
                  name: "SNP International - SLEEK",
                },
              },
            }
          : {}),
      }
    : null;

  return (
    <main className="wrap section sleek-product-page">
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productSchema).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <div className="sleek-breadcrumb">
        <a href="/">Home</a>
        <span>/</span>
        <a href="/shop">Shop</a>
        <span>/</span>
        <span>{p.category.name}</span>
      </div>

      <div className="sleek-product-layout">
        <section className="sleek-gallery">
          <div className="sleek-main-image">
            {p.images[0] ? (
              <img src={p.images[0]} alt={p.name} />
            ) : (
              <div className="sleek-no-image">SLEEK</div>
            )}
            {p.demo && <span className="sleek-demo-badge">DEMO PRODUCT</span>}
          </div>

          {p.images.length > 1 && (
            <div className="sleek-image-thumbnails">
              {p.images.slice(1).map((img, i) => (
                <a
                  href={img}
                  target="_blank"
                  rel="noreferrer"
                  key={i}
                  aria-label={`View product image ${i + 2}`}
                >
                  <img src={img} alt={`${p.name} image ${i + 2}`} />
                </a>
              ))}
            </div>
          )}
        </section>

        <section className="sleek-product-info">
          <div className="eyebrow">{p.category.name}</div>

          <h1 className="sleek-product-title">{p.name}</h1>

          <div className="sleek-price">
            {money(p.price)}
            <span>Inclusive of applicable taxes</span>
          </div>

          <div
            className={`sleek-stock ${
              p.stock > 0 ? "available" : "unavailable"
            }`}
          >
            <span className="sleek-stock-dot" />
            {p.stock > 0
              ? `${p.stock} items available`
              : "Currently out of stock"}
          </div>

          <div className="sleek-product-description">
            <h3>Product Description</h3>
            <p>
              {p.description ||
                "Explore quality sports and fitness products from SLEEK."}
            </p>
          </div>

          <div className="sleek-buy-panel">
            <div className="sleek-buy-heading">Make it yours</div>
            <p>Choose your quantity and add this product to your shopping cart.</p>
            <Buy id={p.id} stock={p.stock} />
          </div>

          <div className="sleek-product-benefits">
            <div>
              <strong>QUALITY</strong>
              <span>Sports & Fitness</span>
            </div>
            <div>
              <strong>SLEEK</strong>
              <span>Trusted by Millions!</span>
            </div>
            <div>
              <strong>SUPPORT</strong>
              <span>Customer Assistance</span>
            </div>
          </div>

          <a className="sleek-enquiry-link" href="/contact">
            Have a question? Enquire about this product →
          </a>
        </section>
      </div>

      {p.specs && Object.keys(p.specs).length > 0 && (
        <section className="sleek-specifications">
          <div className="eyebrow">PRODUCT INFORMATION</div>
          <h2>Specifications</h2>
          <pre>{JSON.stringify(p.specs, null, 2)}</pre>
        </section>
      )}

      {related.length > 0 && (
        <section className="sleek-related-section">
          <div className="eyebrow">YOU MAY ALSO LIKE</div>
          <h2>Related Products</h2>
          <p>Discover more from our sports and fitness collection.</p>

          <div className="grid-products">
            {related.map((x) => (
              <ProductCard key={x.id} p={x} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
