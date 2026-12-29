"use client";

import { useEffect, useState } from "react";

type Coupon = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
};

const blank = {
  code: "",
  type: "PERCENT" as "PERCENT" | "FIXED",
  value: 10,
  minOrder: 0,
  maxDiscount: 0,
  usageLimit: 0,
  expiresAt: "",
  active: true,
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/coupons");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to load coupons");
    setCoupons(data.coupons || []);
  }

  useEffect(() => {
    load().catch((error) => setMessage(error.message));
  }, []);

  function edit(coupon: Coupon) {
    setEditId(coupon.id);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrder: coupon.minOrder,
      maxDiscount: coupon.maxDiscount,
      usageLimit: coupon.usageLimit,
      expiresAt: coupon.expiresAt.slice(0, 10),
      active: coupon.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/coupons", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...(editId ? { id: editId } : {}), expiresAt: new Date(form.expiresAt + "T23:59:59").toISOString() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Save failed");
      await load();
      setForm(blank);
      setEditId("");
      setMessage(editId ? "Coupon updated successfully." : "Coupon created successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this coupon?")) return;
    const response = await fetch("/api/coupons", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Delete failed");
      return;
    }
    setCoupons((old) => old.filter((coupon) => coupon.id !== id));
    setMessage("Coupon deleted.");
  }

  async function toggle(coupon: Coupon) {
    const response = await fetch("/api/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, active: !coupon.active }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Update failed");
      return;
    }
    setCoupons((old) => old.map((item) => item.id === coupon.id ? data.coupon : item));
  }

  return (
    <main style={{ color: "#172033" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800 }}>COUPON MANAGEMENT</h1>
      <p style={{ color: "#64748b", margin: "8px 0 24px" }}>Create and manage discount codes for SLEEK customers.</p>

      <form onSubmit={save} style={{ background: "white", border: "1px solid #e8edf3", borderRadius: 13, padding: 22, marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>{editId ? "Edit Coupon" : "Create Coupon"}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14 }}>
          <label>Coupon Code<input required minLength={3} maxLength={24} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SLEEK10" style={field}/></label>
          <label>Discount Type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "PERCENT" | "FIXED" })} style={field}><option value="PERCENT">Percentage (%)</option><option value="FIXED">Fixed amount (₹)</option></select></label>
          <label>Discount Value<input required type="number" min="1" max={form.type === "PERCENT" ? 100 : undefined} value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} style={field}/></label>
          <label>Minimum Order (₹)<input type="number" min="0" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} style={field}/></label>
          <label>Maximum Discount (₹)<input type="number" min="0" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })} style={field}/></label>
          <label>Usage Limit (0 = unlimited)<input type="number" min="0" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} style={field}/></label>
          <label>Expiry Date<input required type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} style={field}/></label>
          <label style={{ display: "flex", alignItems: "center", gap: 9, paddingTop: 25 }}><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })}/> Active</label>
        </div>
        <button disabled={loading} className="btn" style={{ marginTop: 18 }}>{loading ? "Saving..." : editId ? "Update Coupon" : "Create Coupon"}</button>
        {editId && <button type="button" className="btn secondary" style={{ margin: "18px 0 0 10px" }} onClick={() => { setEditId(""); setForm(blank); }}>Cancel</button>}
        {message && <p role="status">{message}</p>}
      </form>

      <section style={{ background: "white", border: "1px solid #e8edf3", borderRadius: 13, padding: 22, overflowX: "auto" }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>All Coupons ({coupons.length})</h2>
        {!coupons.length ? <p style={{ color: "#64748b" }}>No coupons created yet.</p> : (
          <table style={{ width: "100%", minWidth: 720, borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ textAlign: "left", background: "#f8fafc" }}>{["Code", "Discount", "Minimum", "Usage", "Expires", "Status", "Actions"].map((x) => <th key={x} style={{ padding: 12 }}>{x}</th>)}</tr></thead>
            <tbody>{coupons.map((coupon) => <tr key={coupon.id}>
              <td style={cell}><strong>{coupon.code}</strong></td>
              <td style={cell}>{coupon.type === "PERCENT" ? coupon.value + "%" : "₹" + coupon.value}{coupon.type === "PERCENT" && coupon.maxDiscount > 0 ? " (max ₹" + coupon.maxDiscount + ")" : ""}</td>
              <td style={cell}>₹{coupon.minOrder}</td>
              <td style={cell}>{coupon.usedCount} / {coupon.usageLimit || "∞"}</td>
              <td style={cell}>{new Date(coupon.expiresAt).toLocaleDateString("en-IN")}</td>
              <td style={cell}><button type="button" onClick={() => toggle(coupon)} style={{ border: 0, borderRadius: 20, padding: "6px 10px", cursor: "pointer", background: coupon.active ? "#dcfce7" : "#fee2e2", color: coupon.active ? "#166534" : "#991b1b" }}>{coupon.active ? "Active" : "Inactive"}</button></td>
              <td style={cell}><button type="button" onClick={() => edit(coupon)}>Edit</button>{" "}<button type="button" onClick={() => remove(coupon.id)}>Delete</button></td>
            </tr>)}</tbody>
          </table>
        )}
      </section>
    </main>
  );
}

const field: React.CSSProperties = { display: "block", width: "100%", padding: 11, border: "1px solid #dbe2ea", borderRadius: 8, marginTop: 7 };
const cell: React.CSSProperties = { padding: 12, borderBottom: "1px solid #f1f5f9" };
