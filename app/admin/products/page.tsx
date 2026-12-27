
import { db } from '@/lib/db';
import AdminProducts from '@/components/AdminProducts';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    db.product.findMany({
      orderBy: { createdAt: 'desc' },
    }),
    db.category.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <AdminProducts
      initialProducts={products}
      categories={categories}
    />
  );
}
