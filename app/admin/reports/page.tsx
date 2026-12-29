import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function money(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function SalesReportsPage() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      total: true,
      status: true,
      paymentStatus: true,
      paymentMethod: true,
      createdAt: true,
      delivery: true,
    },
  });

  const totalOrders = orders.length;
  const delivered = orders.filter((order) => order.status === "DELIVERED").length;
  const pending = orders.filter((order) => ["PENDING", "PROCESSING"].includes(order.status)).length;
  const cancelled = orders.filter((order) => order.status === "CANCELLED").length;
  const confirmedRevenue = orders
    .filter((order) =>
      order.paymentStatus === "PAID" ||
      (order.paymentMethod === "COD" && order.status === "DELIVERED")
    )
    .reduce((sum, order) => sum + order.total, 0);

  const last30Days = orders.filter((order) =>
    order.createdAt.getTime() >= Date.now() - 30 * 24 * 60 * 60 * 1000
  );
  const last30Revenue = last30Days
    .filter((order) =>
      order.paymentStatus === "PAID" ||
      (order.paymentMethod === "COD" && order.status === "DELIVERED")
    )
    .reduce((sum, order) => sum + order.total, 0);

  const stats = [
    { label: "Total Orders", value: totalOrders.toLocaleString("en-IN") },
    { label: "Delivered Orders", value: delivered.toLocaleString("en-IN") },
    { label: "Pending / Processing", value: pending.toLocaleString("en-IN") },
    { label: "Cancelled Orders", value: cancelled.toLocaleString("en-IN") },
    { label: "Confirmed Revenue", value: money(confirmedRevenue) },
    { label: "Confirmed Revenue (30 days)", value: money(last30Revenue) },
  ];

  return (
    <main style={{ color: "#172033" }}>
      <div style={{ marginBottom: 25 }}>
        <span style={{ color: "#64748b", fontSize: 11, fontWeight: 800, letterSpacing: 2 }}>
          BUSINESS OVERVIEW
        </span>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: "7px 0" }}>Sales Reports</h1>
        <p style={{ color: "#64748b", margin: 0 }}>
          Order performance and confirmed sales from your SLEEK store.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 15,
        marginBottom: 25,
      }}>
        {stats.map((stat) => (
          <section key={stat.label} style={{
            background: "white",
            border: "1px solid #e8edf3",
            borderRadius: 12,
            padding: 20,
            boxShadow: "0 4px 15px #11182708",
          }}>
            <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 12px" }}>{stat.label}</p>
            <strong style={{ fontSize: 24 }}>{stat.value}</strong>
          </section>
        ))}
      </div>

      <section style={{
        background: "white",
        border: "1px solid #e8edf3",
        borderRadius: 12,
        padding: 20,
        overflowX: "auto",
      }}>
        <h2 style={{ fontSize: 17, margin: "0 0 5px" }}>Recent Orders</h2>
        <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 16px" }}>
          Latest 20 orders. Revenue includes paid online orders and delivered COD orders only.
        </p>
        {orders.length === 0 ? (
          <p style={{ color: "#64748b" }}>No orders available yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620, fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", background: "#f8fafc" }}>
                {["Order ID", "Date", "Customer", "Payment", "Status", "Total"].map((heading) => (
                  <th key={heading} style={{ padding: 12, borderBottom: "1px solid #e5e7eb" }}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 20).map((order) => {
                const delivery = order.delivery as { name?: string } | null;
                return (
                  <tr key={order.id}>
                    <td style={{ padding: 12, borderBottom: "1px solid #f1f5f9" }}>#{order.id.slice(-8).toUpperCase()}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #f1f5f9" }}>{order.createdAt.toLocaleDateString("en-IN")}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #f1f5f9" }}>{delivery?.name || "Guest"}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #f1f5f9" }}>{order.paymentMethod || "N/A"} / {order.paymentStatus}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #f1f5f9" }}>{order.status}</td>
                    <td style={{ padding: 12, borderBottom: "1px solid #f1f5f9", fontWeight: 700 }}>{money(order.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
