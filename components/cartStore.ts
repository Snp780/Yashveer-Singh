
"use client";

import { useEffect, useState } from "react";

export type CartItem = {
  id: string;
  qty: number;
};

const key = "sleek-cart";

export function read(): CartItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");

    if (!Array.isArray(saved)) return [];

    // Duplicate products ko merge karein
    const merged = new Map<string, number>();

    saved.forEach((item: any) => {
      if (!item?.id) return;

      const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
      merged.set(item.id, (merged.get(item.id) || 0) + qty);
    });

    return Array.from(merged, ([id, qty]) => ({ id, qty }));
  } catch {
    return [];
  }
}

export function write(items: CartItem[]) {
  const merged = new Map<string, number>();

  items.forEach((item) => {
    if (!item?.id) return;

    const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
    merged.set(item.id, (merged.get(item.id) || 0) + qty);
  });

  const updated = Array.from(merged, ([id, qty]) => ({ id, qty }));

  localStorage.setItem(key, JSON.stringify(updated));
  window.dispatchEvent(new Event("sleek-cart"));
}

export function add(id: string, qty: number) {
  if (!id || qty <= 0) return;

  const items = read();
  const existing = items.find((item) => item.id === id);

  if (existing) {
    existing.qty += Math.floor(qty);
  } else {
    items.push({ id, qty: Math.floor(qty) });
  }

  write(items);
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const update = () => setItems(read());

    update();

    window.addEventListener("sleek-cart", update);
    window.addEventListener("storage", update);

    return () => {
      window.removeEventListener("sleek-cart", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return items;
}
