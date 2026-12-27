
"use client";

import { useState } from "react";

type Category = {
  id: string;
  name: string;
  image: string;
  _count: { products: number };
};

export default function AdminCategories({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [editId, setEditId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function editCategory(category: Category) {
    setEditId(category.id);
    setName(category.name);
    setImage(category.image || "");
    setMessage("Editing: " + category.name);

    document.getElementById("category-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function saveCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/categories", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editId ? { id: editId } : {}),
          name: name.trim(),
          image: image.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Save failed");
      }

      if (editId) {
        setCategories((old) =>
          old.map((item) =>
            item.id === editId
              ? { ...item, ...result.category }
              : item
          )
        );
        setMessage("Category updated successfully!");
      } else {
        setCategories((old) =>
          [...old, { ...result.category, _count: { products: 0 } }]
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setMessage("Category added successfully!");
      }

      setEditId("");
      setName("");
      setImage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function deleteCategory(id: string) {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      const response = await fetch("/api/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Delete failed");

      setCategories((old) => old.filter((item) => item.id !== id));
      setMessage("Category deleted successfully!");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  return (
    <main className="wrap section">
      <h1 className="heading">CATEGORY MANAGEMENT</h1>
      <p>Add, edit and manage your store categories.</p>

      <div className="panel" id="category-form" style={{ margin: "25px 0", scrollMarginTop: 30 }}>
        <h2>{editId ? "Edit Category" : "Add New Category"}</h2>

        <form onSubmit={saveCategory}>
          <p>Category Name</p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter category name"
            required
            minLength={2}
            style={{ width: "100%", padding: 12, marginBottom: 15 }}
          />

          <p>Category Image URL</p>
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="Enter image URL"
            style={{ width: "100%", padding: 12, marginBottom: 15 }}
          />

          {image && (
            <div style={{ marginBottom: 15 }}>
              <img
                src={image}
                alt="Category preview"
                style={{ width: 150, height: 100, objectFit: "cover", borderRadius: 8 }}
              />
            </div>
          )}

          <button type="submit" disabled={loading} className="btn">
            {loading ? "Please wait..." : editId ? "Update Category" : "Add Category"}
          </button>

          {editId && (
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                setEditId("");
                setName("");
                setImage("");
                setMessage("");
              }}
              style={{ marginLeft: 10 }}
            >
              Cancel
            </button>
          )}
        </form>

        {message && <p role="status" style={{ marginTop: 15 }}>{message}</p>}
      </div>

      <div className="panel">
        <h2>All Categories ({categories.length})</h2>

        {categories.length === 0 && <p>No categories added yet.</p>}

        {categories.map((category) => (
          <div
            key={category.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 15,
              flexWrap: "wrap",
              padding: "15px 0",
              borderBottom: "1px solid #ddd",
            }}
          >
            {category.image ? (
              <img
                src={category.image}
                alt={category.name}
                style={{ width: 75, height: 65, objectFit: "cover", borderRadius: 8 }}
              />
            ) : (
              <div style={{ width: 75, height: 65, background: "#eee", borderRadius: 8 }} />
            )}

            <div style={{ flex: 1 }}>
              <strong>{category.name}</strong>
              <p>Products: {category._count.products}</p>
            </div>

            <button type="button" className="btn" onClick={() => editCategory(category)}>
              Edit
            </button>

            <button type="button" className="btn secondary" onClick={() => deleteCategory(category.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
