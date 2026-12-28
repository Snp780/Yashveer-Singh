
"use client";

import { useEffect, useState } from "react";

type Order = {
  id: string;
  items: {
    id?: string;
    name?: string;
    qty?: number;
    price?: number;
  }[];
  delivery: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
  total: number;
  status: string;
  paymentMethod?: string | null;
  paymentStatus?: string;
  createdAt: string;
};

const statuses = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/admin/orders");
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Unable to load orders");

      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Update failed");

      setOrders(current =>
        current.map(order =>
          order.id === id ? { ...order, status: data.order.status } : order
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed");
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const pending = orders.filter(o => o.status === "PENDING").length;
  const processing = orders.filter(o => o.status === "PROCESSING").length;
  const delivered = orders.filter(o => o.status === "DELIVERED").length;

  return (
    <main style={{ color: "#111827" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800 }}>
        ORDER MANAGEMENT
      </h1>

      <p style={{ color: "#6b7280", margin: "8px 0 25px" }}>
        Manage real SLEEK customer orders
      </p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
        gap: 15,
        marginBottom: 25
      }}>
        {[
          ["Total Orders", orders.length],
          ["Pending", pending],
          ["Processing", processing],
          ["Delivered", delivered],
        ].map(([label, value]) => (
          <div key={label} style={{
            background: "white",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 2px 8px #00000008"
          }}>
            <p style={{ color: "#6b7280" }}>{label}</p>
            <h2 style={{ fontSize: 28, fontWeight: 800 }}>{value}</h2>
          </div>
        ))}
      </div>

      <button
        onClick={loadOrders}
        style={{
          background: "#111827",
          color: "white",
          padding: "11px 20px",
          borderRadius: 8,
          marginBottom: 20,
          cursor: "pointer"
        }}
      >
        Refresh Orders
      </button>

      {loading && <p>Loading orders...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div style={{ background: "white", padding: 25, borderRadius: 12 }}>
          No orders found in database.
        </div>
      )}

      {!loading && orders.map(order => (
        <div key={order.id} style={{
          background: "white",
          padding: 22,
          borderRadius: 12,
          marginBottom: 18,
          border: "1px solid #e5e7eb"
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12
          }}>
            <div>
              <strong>Order: {order.id}</strong>
              <p style={{ color: "#6b7280", fontSize: 13 }}>
                {new Date(order.createdAt).toLocaleString("en-IN")}
              </p>
            </div>

            <select
              value={order.status}
              onChange={e => updateStatus(order.id, e.target.value)}
              style={{
                padding: 10,
                border: "1px solid #ddd",
                borderRadius: 8
              }}
            >
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <hr style={{ margin: "15px 0", borderColor: "#eee" }} />

          <h3 style={{ fontWeight: 700 }}>Customer Details</h3>
          <p>Name: {order.delivery?.name || "N/A"}</p>
          <p>Phone: {order.delivery?.phone || "N/A"}</p>
          <p>Email: {order.delivery?.email || "N/A"}</p>
          <p>
            Address: {[
              order.delivery?.address,
              order.delivery?.city,
              order.delivery?.state,
              order.delivery?.postalCode
            ].filter(Boolean).join(", ") || "N/A"}
          </p>

          <h3 style={{ fontWeight: 700, marginTop: 18 }}>Products</h3>

          {order.items?.map((item, index) => (
            <p key={item.id || index}>
              {item.name || "Product"} — Qty: {item.qty || 0} —
              ₹{item.price || 0}
            </p>
          ))}

          <h3 style={{
            fontSize: 20,
            fontWeight: 800,
            marginTop: 15
          }}>
            Total: ₹{order.total}
          </h3>
        </div>
      ))}
    </main>
  );
}
