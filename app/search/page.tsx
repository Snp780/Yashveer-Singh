import { db } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
export const dynamic = "force-dynamic";
export const metadata = { title: "Search products" };
export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string}>}) {
 const q=(await searchParams).q?.trim()||"";
 const products=q?await db.product.findMany({where:{OR:[{name:{contains:q,mode:"insensitive"}},{description:{contains:q,mode:"insensitive"}}]},orderBy:{createdAt:"desc"},take:60}):[];
 return <main className="wrap section"><div className="eyebrow">Find your gear</div><h1 className="heading">Search products</h1><form action="/search" style={{display:"flex",gap:10,margin:"24px 0"}}><input className="field" name="q" defaultValue={q} placeholder="Search sports and fitness products..." aria-label="Search products"/><button className="btn" type="submit">Search</button></form>{q?<><p className="muted">{products.length} result(s) for “{q}”</p>{products.length?<div className="grid-products" style={{marginTop:20}}>{products.map(p=><ProductCard key={p.id} p={p}/>)}</div>:<p className="panel">No products found. Try another search.</p>}</>:<p className="muted">Enter a product name or keyword to begin.</p>}</main>;
}