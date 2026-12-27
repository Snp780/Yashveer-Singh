
import { db } from "@/lib/db";
import AdminCategories from "@/components/AdminCategories";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return <AdminCategories initialCategories={categories} />;
}
