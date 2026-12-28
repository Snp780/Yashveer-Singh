import Link from "next/link";
import { db } from "@/lib/db";
import { user } from "@/lib/auth";
import ProductCard from "@/components/ProductCard";
export const dynamic="force-dynamic";
export const metadata={title:"Wishlist"};
export default async function WishlistPage(){
 const currentUser=await user();
 if(!currentUser)return <main className="wrap section stack"><h1 className="heading">Your wishlist</h1><p>Please log in to view your saved products.</p><Link className="btn" href="/account">Login / Create account</Link></main>;
 const ids=Array.isArray(currentUser.wishlist)?currentUser.wishlist.filter((id):id is string=>typeof id==="string"):[];
 const products=ids.length?await db.product.findMany({where:{id:{in:ids}}}):[];
 return <main className="wrap section"><div className="eyebrow">Saved for later</div><h1 className="heading">Your wishlist</h1>{!products.length?<div className="panel" style={{marginTop:24}}><p>Your wishlist is empty.</p><Link className="btn" href="/shop">Explore products</Link><p className="muted">You can manage saved product IDs in your account profile.</p></div>:<div className="grid-products" style={{marginTop:24}}>{products.map(p=><ProductCard key={p.id} p={p}/>)}</div>}</main>;
}