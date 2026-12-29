
"use client";

import { useEffect, useState } from "react";
import { useCart, write } from "./cartStore";
import { money } from "@/lib/money";
import Link from "next/link";

export default function Cart({ checkout = false }: { checkout?: boolean }) {
  const items = useCart();
  const [products, setProducts] = useState<any[]>([]);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [upiOrderId, setUpiOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : data.products || []))
      .finally(() => setReady(true));
  }, []);

  const total = items.reduce(
    (sum, item) =>
      sum + (products.find((p) => p.id === item.id)?.price || 0) * item.qty,
    0
  );

  async function applyCoupon() {
    if (!couponCode.trim()) {
      setCouponMessage("Enter a coupon code.");
      return;
    }
    setCouponLoading(true);
    setCouponMessage("");
    try {
      const response = await fetch(`/api/coupons?code=${encodeURIComponent(couponCode.trim())}&subtotal=${total}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Coupon could not be applied");
      setAppliedCoupon({ code: data.code, discount: data.discount });
      setCouponMessage("Coupon applied successfully!");
    } catch (error) {
      setAppliedCoupon(null);
      setCouponMessage(error instanceof Error ? error.message : "Coupon could not be applied");
    } finally {
      setCouponLoading(false);
    }
  }

  const payableTotal = Math.max(0, total - (appliedCoupon?.discount || 0));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const delivery = Object.fromEntries(new FormData(e.currentTarget));

      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, delivery, paymentMethod, couponCode: appliedCoupon?.code || "" }),
      });

      const d = await r.json();

      if (!r.ok) {
        setMsg(d.error || "Checkout failed");
        return;
      }

      if (d.upiQr) {
        write([]);
        setUpiOrderId(d.id);
        setMsg("Order created. Please complete the UPI payment below. Your order will be confirmed after payment verification.");
        return;
      }

      if (d.cod) {
        write([]);
        setMsg("COD Order placed successfully! Order ID: " + d.id);
        return;
      }

      if (d.demo) {
        write([]);
        setMsg("Demo order created. Online payment is not configured. Order ID: " + d.id);
        return;
      }

      const w = window as any;
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        const rzp = new w.Razorpay({
          key: d.key,
          order_id: d.gatewayId,
          amount: d.total * 100,
          currency: "INR",
          name: "SLEEK",
          description: "SLEEK Store Order",
          handler: async (response: any) => {
            const v = await fetch("/api/payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...response, id: d.id }),
            });

            if (v.ok) {
              write([]);
              setMsg("Payment successful! Order ID: " + d.id);
            } else {
              setMsg("Payment verification pending. Contact support.");
            }
          },
        });

        rzp.open();
      };

      script.onerror = () => setMsg("Payment gateway could not load.");
      document.body.appendChild(script);
    } catch {
      setMsg("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      {!ready && <p>Loading cart...</p>}

      {ready && !items.length && (
        <p>Your cart is empty. <Link href="/shop">Shop products</Link></p>
      )}

      {items.map((item) => {
        const product = products.find((p) => p.id === item.id);

        return (
          <div className="panel nav" key={item.id}>
            <strong>{product?.name || "Unavailable product"}</strong>
            <span>{product ? money(product.price) : ""}</span>

            <label>
              Qty
              <input
                type="number"
                min={1}
                max={product?.stock || 1}
                value={item.qty}
                onChange={(e) =>
                  write(items.map((x) =>
                    x.id === item.id
                      ? {
                          ...x,
                          qty: Math.max(1, Math.min(
                            product?.stock || 1,
                            Number(e.target.value)
                          )),
                        }
                      : x
                  ))
                }
                style={{ width: 60 }}
              />
            </label>

            <button
              type="button"
              onClick={() => write(items.filter((x) => x.id !== item.id))}
            >
              Remove
            </button>
          </div>
        );
      })}

      <div className="panel">
        <p>Subtotal: {money(total)}</p>
        <p>Shipping: ₹0</p>
        <strong>Total: {money(total)}</strong>
      </div>

      {items.length > 0 && (
        checkout ? (
          <form className="panel stack" onSubmit={submit}>
            <h2>Delivery Information</h2>

            {["name", "phone", "email", "address", "city", "state", "postalCode"].map((field) => (
              <label key={field}>
                {field}
                <input
                  className="field"
                  name={field}
                  required
                  type={field === "email" ? "email" : "text"}
                />
              </label>
            ))}

            <h2>Payment Method</h2>

            <label>
              <input
                type="radio"
                name="paymentChoice"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />
              {" "}Cash on Delivery (COD)
            </label>

            <label>
              <input type="radio" name="paymentChoice" checked={paymentMethod === "UPI_QR"} onChange={() => setPaymentMethod("UPI_QR")} />
              {" "}Scan & Pay with UPI (ICICI)
            </label>
            <label>
              <input type="radio" name="paymentChoice" checked={paymentMethod === "ONLINE"} onChange={() => setPaymentMethod("ONLINE")} />
              {" "}Pay Online with Razorpay
            </label>
            {paymentMethod === "UPI_QR" && (
              <div className="panel stack" style={{ alignItems: "center", textAlign: "center" }}>
                <h3>Scan & Pay with any UPI App</h3>
                <img src="/images/sleek-upi-qr.svg" alt="SNP INTERNATIONAL UPI payment QR code" width="240" height="240" />
                <strong>SNP INTERNATIONAL</strong>
                <p>UPI ID: <strong>snpinter@icici</strong></p>
                <p>Amount to pay: <strong>{money(total)}</strong></p>
                <a className="btn" href={`upi://pay?pa=snpinter@icici&pn=SNP%20INTERNATIONAL&am=${total}&cu=INR&tn=SLEEK%20Order`}>Open UPI App</a>
                <p>Order confirmation will follow after payment verification.</p>
              </div>
            )}
            {paymentMethod === "ONLINE" && <p>Online payments are processed securely through Razorpay.</p>}

            <button className="btn" type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : paymentMethod === "COD"
                  ? "Place COD Order"
                  : "Pay Now"}
            </button>
          </form>
        ) : (
          <Link href="/checkout" className="btn">
            Proceed to checkout
          </Link>
        )
      )}

      {msg && <p role="status">{msg}</p>}
      {upiOrderId && <div className="panel stack"><strong>UPI payment instructions</strong><p>Order ID: {upiOrderId}</p><p>Pay the order amount to snpinter@icici and share the UPI transaction reference with SLEEK support.</p><img src="/images/sleek-upi-qr.svg" alt="SNP INTERNATIONAL UPI QR code" width="240" height="240" /></div>}
    </div>
  );
}

