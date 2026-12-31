
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { add, useCart } from "./cartStore";
import { money } from "@/lib/money";

export type Item = {
  id: string;
  slug: string;
  name: string;
  price: number;
  stock: number;
  images: string[];
  demo: boolean;
};

export default function ProductCard({ p }: { p: Item }) {
  const cartItems = useCart();
  const [showMessage, setShowMessage] = useState(false);

  const cartQty =
    cartItems.find((item) => item.id === p.id)?.qty || 0;

  useEffect(() => {
    if (!showMessage) return;

    const timer = setTimeout(() => {
      setShowMessage(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [showMessage]);

  function handleAdd() {
    add(p.id, 1);
    setShowMessage(true);
  }

  return (
    <article className="product">
      <Link href={"/product/" + p.slug}>
        <img
          src={p.images[0] || "/placeholder.svg"}
          alt={p.name}
          loading="lazy"
        />
      </Link>

      <div style={{ padding: 14 }} className="stack">
        {p.demo && <span className="tag">DEMO PRODUCT</span>}

        <Link href={"/product/" + p.slug}>
          <strong>{p.name}</strong>
        </Link>

        <div>{money(p.price)}</div>

        <small className="muted">
          {p.stock > 0 ? "In stock" : "Out of stock"}
        </small>

        <Link
          className="btn secondary"
          href={"/product/" + p.slug}
        >
          View details
        </Link>

        <button
          className="btn"
          disabled={!p.stock || cartQty >= p.stock}
          onClick={handleAdd}
        >
          {cartQty > 0 ? `Add More (${cartQty} in cart)` : "Add to cart"}
        </button>

        {showMessage && (
          <div
            role="status"
            style={{
              padding: "12px",
              background: "#e8f7ed",
              color: "#16743a",
              borderRadius: "8px",
              fontWeight: 600,
            }}
          >
            ✓ {p.name} added successfully!
            <br />
            Cart Quantity: {cartQty}
            <br />
            <Link href="/cart" style={{ textDecoration: "underline" }}>
              View Cart →
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
