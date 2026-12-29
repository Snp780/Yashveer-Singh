import Link from "next/link";
import { user } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Track order" };

type OrderItem = { id?: string; name?: string; qty?: number; price?: number };

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const orderId = (await searchParams).order?.trim() || "";
  const currentUser = await user();
  const order = orderId && currentUser
    ? await db.order.findFirst({ where: { id: orderId, userId: currentUser.id } })
    : null;

  const delivery = order?.delivery && typeof order.delivery === "object" && !Array.isArray(order.delivery)
    ? order.delivery as Record<string, unknown>
    : {};
  const items = Array.isArray(order?.items) ? order.items as OrderItem[] : [];
  const status = order?.status.toUpperCase() || "";
  const stages = [
    { key: "PENDING", label: "Order placed" },
    { key: "PROCESSING", label: "Processing" },
    { key: "SHIPPED", label: "Shipped" },
    { key: "DELIVERED", label: "Delivered" },
  ];
  const currentStage = status === "PAID" ? 1 : stages.findIndex((stage) => stage.key === status);
  const isCancelled = ["CANCELLED", "PAYMENT_FAILED"].includes(status);

  return (
    <main className="wrap section stack">
      <div className="eyebrow">SLEEK order support</div>
      <h1 className="heading">Track your order</h1>
      {!currentUser ? (
        <div className="panel stack">
          <p>Please log in to securely view your order status.</p>
          <Link className="btn" href="/account">Login to your account</Link>
        </div>
      ) : !orderId ? (
        <div className="panel stack">
          <p>Choose an order from your order history to see its latest status.</p>
          <Link className="btn" href="/orders">Go to My Orders</Link>
        </div>
      ) : !order ? (
        <div className="panel stack">
          <p>We could not find this order in your account.</p>
          <Link href="/orders">Back to My Orders</Link>
        </div>
      ) : (
        <div className="panel stack">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <strong>Order #{order.id}</strong>
            <span className="tag">{order.status.replaceAll("_", " ")}</span>
          </div>
          <p className="muted">Placed on {new Date(order.createdAt).toLocaleString("en-IN")}</p>

          <section className="stack">
            <h2>Order progress</h2>
            {isCancelled ? (
              <p role="status">This order is marked as {order.status.replaceAll("_", " ").toLowerCase()}. Please contact SLEEK support if you need help.</p>
            ) : (
              <ol className="stack" style={{ paddingLeft: 22 }}>
                {stages.map((stage, index) => (
                  <li key={stage.key} style={{ fontWeight: index <= currentStage ? 700 : 400, opacity: index <= currentStage ? 1 : 0.55 }}>
                    {stage.label} {index <= currentStage ? "✓" : ""}
                  </li>
                ))}
              </ol>
            )}
            <p><strong>Current status:</strong> {order.status.replaceAll("_", " ")}</p>
            <p><strong>Payment:</strong> {order.paymentStatus.replaceAll("_", " ")}{order.paymentMethod ? " · " + order.paymentMethod.replaceAll("_", " ") : ""}</p>
            <h2>Total: {money(order.total)}</h2>
          </section>

          <section className="stack">
            <h2>Items in this order</h2>
            {items.map((item, index) => (
              <div key={item.id || index} style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <span>{item.name || "Product"} × {item.qty || 1}</span>
                <strong>{money((item.price || 0) * (item.qty || 1))}</strong>
              </div>
            ))}
          </section>

          <section className="stack">
            <h2>Delivery details</h2>
            <p>{String(delivery.name || "")}</p>
            <p>{String(delivery.phone || "")}</p>
            <p>{String(delivery.address || "")}</p>
            <p>{[delivery.city, delivery.state, delivery.postalCode].filter(Boolean).map(String).join(", ")}</p>
          </section>

          <p className="muted">For delivery or payment assistance, contact our team.</p>
          <Link className="btn secondary" href="/contact">Contact SLEEK support</Link>
          <Link href="/orders">Back to My Orders</Link>
        </div>
      )}
    </main>
  );
}
