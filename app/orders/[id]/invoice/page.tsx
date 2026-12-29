import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { user } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
import { businessDetails } from "@/lib/business-details";
import PrintInvoiceButton from "./print-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order invoice | SLEEK" };
type Item = { id?: string; name?: string; qty?: number; price?: number };

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const currentUser = await user();
  if (!currentUser) redirect("/account");
  const { id } = await params;
  const order = await db.order.findFirst({ where: { id, userId: currentUser.id } });
  if (!order) notFound();
  const delivery = order.delivery && typeof order.delivery === "object" && !Array.isArray(order.delivery) ? order.delivery as Record<string, unknown> : {};
  const items = Array.isArray(order.items) ? order.items as Item[] : [];
  const address = [delivery.address, delivery.city, delivery.state, delivery.postalCode].filter(Boolean).map(String).join(", ");

  return <main className="wrap section">
    <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 20 }}>
      <Link className="btn secondary" href="/orders">← My Orders</Link><PrintInvoiceButton />
    </div>
    <article id="sleek-invoice" className="panel" style={{ maxWidth: 900, margin: "0 auto", padding: 32, color: "#111827", background: "#fff" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 24, flexWrap: "wrap", borderBottom: "2px solid #111827", paddingBottom: 20 }}>
        <div><div style={{ fontSize: 28, fontWeight: 900 }}>SLEEK<span style={{ color: "#E52329" }}>.</span></div>
          <h1 style={{ fontSize: 22, margin: "8px 0" }}>ORDER INVOICE</h1><strong>{businessDetails.name}</strong>
          <p>{businessDetails.address}</p><p>GSTIN: {businessDetails.gstin}</p><p>{businessDetails.email} · {businessDetails.phone}</p>
        </div>
        <div><strong>Order No.</strong><p style={{ overflowWrap: "anywhere" }}>{order.id}</p><strong>Order Date</strong><p>{new Date(order.createdAt).toLocaleDateString("en-IN")}</p><strong>Payment Status</strong><p>{order.paymentStatus.replaceAll("_", " ")}</p></div>
      </header>
      <section style={{ padding: "22px 0", borderBottom: "1px solid #ddd" }}><h2>Bill To / Ship To</h2><strong>{String(delivery.name || "Customer")}</strong><p>{address || "Address not available"}</p><p>Phone: {String(delivery.phone || "—")}</p><p>Email: {String(delivery.email || "—")}</p></section>
      <div style={{ overflowX: "auto", paddingTop: 20 }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 500 }}>
        <thead><tr style={{ background: "#f3f4f6", textAlign: "left" }}><th style={{ padding: 12 }}>#</th><th style={{ padding: 12 }}>Description</th><th style={{ padding: 12, textAlign: "right" }}>Qty</th><th style={{ padding: 12, textAlign: "right" }}>Unit Price</th><th style={{ padding: 12, textAlign: "right" }}>Amount</th></tr></thead>
        <tbody>{items.map((item,index) => { const qty=Math.max(1,Number(item.qty||1)); const price=Number(item.price||0); return <tr key={item.id||index} style={{ borderBottom: "1px solid #e5e7eb" }}><td style={{ padding: 12 }}>{index+1}</td><td style={{ padding: 12 }}>{item.name||"Product"}</td><td style={{ padding: 12,textAlign:"right" }}>{qty}</td><td style={{ padding: 12,textAlign:"right" }}>{money(price)}</td><td style={{ padding: 12,textAlign:"right" }}>{money(price*qty)}</td></tr>; })}</tbody>
      </table></div>
      <div style={{ textAlign: "right", padding: "20px 0", borderBottom: "1px solid #ddd" }}><strong style={{ fontSize: 20 }}>Order Total: {money(order.total)}</strong><p style={{ color: "#6b7280", fontSize: 12 }}>Amount as recorded for this order.</p></div>
      <section style={{ paddingTop: 20 }}><h2>Bank Details (for bank transfer)</h2><p>Account Holder: {businessDetails.accountHolder}</p><p>Bank: {businessDetails.bankName}</p><p>Account Number: {businessDetails.accountNumber ? businessDetails.accountNumber : "Please contact SLEEK for bank transfer details"}</p><p>IFSC: {businessDetails.ifsc}</p><p>Branch: {businessDetails.branch}</p></section>
      <footer style={{ borderTop: "1px solid #ddd", marginTop: 24, paddingTop: 16, textAlign: "center", color: "#6b7280", fontSize: 12 }}>Thank you for shopping with SLEEK · SNP INTERNATIONAL</footer>
      <p className="no-print" style={{ marginTop: 18, fontSize: 12, color: "#6b7280" }}>This is a printable order invoice/receipt. GST tax breakup and HSN details are not calculated in this version.</p>
    </article>
    <style>{`@media print { body { background:#fff !important; } .no-print, header.site-header, footer.site-footer { display:none !important; } #sleek-invoice { border:0 !important; box-shadow:none !important; max-width:100% !important; padding:0 !important; } main { padding:0 !important; } }`}</style>
  </main>;
}
