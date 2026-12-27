
import { db } from '@/lib/db';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop all' };

export default async function Shop() {
  const products = await db.product.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="wrap section">
      <div className="eyebrow">SLEEK catalogue</div>
      <h1 className="heading">Shop all products</h1>
      <p>{products.length} products</p>

      {products.length === 0 ? (
        <p>No products available.</p>
      ) : (
        <div className="grid-products">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </main>
  );
}
