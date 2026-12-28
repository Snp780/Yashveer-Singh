
"use client";

import { useMemo, useState } from "react";
import ProductCard, { type Item } from "@/components/ProductCard";

type ShopProduct = Item & {
  description: string;
  category: {
    id: string;
    name: string;
  };
};

export default function ShopCatalog({
  products,
}: {
  products: ShopProduct[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sort, setSort] = useState("latest");

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category.name))].sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    const result = products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term);

      const matchesCategory =
        category === "ALL" || p.category.name === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [products, search, category, sort]);

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 12,
          margin: "25px 0",
        }}
      >
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", padding: 13, border: "1px solid #ddd", borderRadius: 8 }}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ width: "100%", padding: 13, border: "1px solid #ddd", borderRadius: 8, background: "white" }}
        >
          <option value="ALL">All Categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{ width: "100%", padding: 13, border: "1px solid #ddd", borderRadius: 8, background: "white" }}
        >
          <option value="latest">Latest Products</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      <p className="muted" style={{ marginBottom: 18 }}>
        Showing {filteredProducts.length} of {products.length} products
      </p>

      {filteredProducts.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center" }}>
          <h3>No products found</h3>
          <p className="muted">Try another search or category.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch("");
              setCategory("ALL");
              setSort("latest");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid-products">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}
