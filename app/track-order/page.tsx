import Link from "next/link";
import { user } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
export const dynamic="force-dynamic";
export const metadata={title:"Track order"};
export default async function TrackOrderPage({searchParams}:{searchParams:Promise<{order?:string}>}){
 const orderId=(await searchParams).order?.trim()||"";
 const currentUser=await user();
 const order=orderId&&currentUser?await db.order.findFirst({where:{id:orderId,userId:currentUser.id}}):null;
 return <main className="wrap section stack"><div className="eyebrow">Order support</div><h1 className="heading">Track your order</h1>{!currentUser?<div className="panel"><p>Please log in to securely view your order status.</p><Link className="btn" href="/account">Login to your account</Link></div>:!orderId?<div className="panel"><p>Open My Orders and select “Track this order” to see its current status.</p><Link className="btn" href="/orders">Go to My Orders</Link></div>:!order?<div className="panel"><p>We could not find this order in your account.</p><Link href="/orders">Back to My Orders</Link></div>:<div className="panel stack"><p>Order #{order.id}</p><h2>{order.status}</h2><p>Payment: {order.paymentStatus}</p><strong>Total: {money(order.total)}</strong><p className="muted">Order date: {new Date(order.createdAt).toLocaleString("en-IN")}</p><Link href="/orders">Back to My Orders</Link></div>}</main>;
}