import Link from "next/link";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "Categories" };
export default async function CategoriesPage() {
  const categories = await db.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } });
  return <main className="wrap section"><div className="eyebrow">Explore SLEEK</div><h1 className="heading">Shop by category</h1><p className="muted">Find the right equipment for your sport and fitness goals.</p>{categories.length ? <div className="three" style={{marginTop:28}}>{categories.map(c => <Link className="panel stack" key={c.id} href={"/shop?category="+encodeURIComponent(c.name)}><h2>{c.name}</h2><p className="muted">{c._count.products} products</p><span className="btn">Explore category →</span></Link>)}</div> : <p className="panel">Categories will appear here soon.</p>}</main>;
}