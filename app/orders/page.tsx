import Link from "next/link";
import { user } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
export const dynamic="force-dynamic";
export const metadata={title:"My orders"};
export default async function OrdersPage(){
 const currentUser=await user();
 if(!currentUser)return <main className="wrap section stack"><h1 className="heading">My orders</h1><p>Log in to see your order history.</p><Link className="btn" href="/account">Login / My Account</Link></main>;
 const orders=await db.order.findMany({where:{userId:currentUser.id},orderBy:{createdAt:"desc"}});
 return <main className="wrap section"><div className="eyebrow">Your purchases</div><h1 className="heading">My orders</h1>{!orders.length?<div className="panel" style={{marginTop:24}}>You have not placed any orders yet. <Link href="/shop">Start shopping</Link>.</div>:<div className="stack" style={{marginTop:24}}>{orders.map(o=><article className="panel stack" key={o.id}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><strong>Order #{o.id}</strong><span className="tag">{o.status}</span></div><p className="muted">{new Date(o.createdAt).toLocaleString("en-IN")}</p><strong>Total: {money(o.total)}</strong><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><Link className="btn secondary" href={"/track-order?order="+encodeURIComponent(o.id)}>Track this order</Link><Link className="btn" href={"/orders/"+encodeURIComponent(o.id)+"/invoice"}>View Invoice</Link></div></article>)}</div>}</main>;
}