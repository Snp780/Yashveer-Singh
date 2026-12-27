
'use client';

import { useState } from 'react';

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  images: string[];
};

type Category = {
  id: string;
  name: string;
};

export default function AdminProducts({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    price: '0',
    stock: '0',
    categoryId: categories[0]?.id || '',
    images: '',
  });

  function resetForm() {
    setEditingId('');
    setForm({
      name: '',
      slug: '',
      description: '',
      price: '0',
      stock: '0',
      categoryId: categories[0]?.id || '',
      images: '',
    });
  }

  function editProduct(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: String(p.price),
      stock: String(p.stock),
      categoryId: p.categoryId,
      images: p.images.join('\n'),
    });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        images: form.images.split('\n').map(x => x.trim()).filter(Boolean),
      };

      const response = await fetch('/api/products', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          editingId ? { id: editingId, ...payload } : payload
        ),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'Save failed');

      if (editingId) {
        setProducts(old =>
          old.map(p => p.id === editingId ? result.product : p)
        );
      } else {
        setProducts(old => [result.product, ...old]);
      }

      resetForm();
      alert('Product saved successfully!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id: string) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await fetch('/api/products', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Delete failed');

      setProducts(old => old.filter(p => p.id !== id));
      if (editingId === id) resetForm();
      alert('Product deleted successfully!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Delete failed');
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 20 }}>
        Products Management
      </h1>

      <form onSubmit={saveProduct} style={{
        background: 'white',
        padding: 22,
        borderRadius: 10,
        marginBottom: 25,
        display: 'grid',
        gap: 12,
      }}>
        <h2 style={{ fontSize: 20, fontWeight: 'bold' }}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>

        <input required placeholder="Product Name"
          value={form.name}
          onChange={e => setForm({...form, name: e.target.value})}
          style={fieldStyle} />

        <input required placeholder="Product Slug (example: sleek-shirt)"
          value={form.slug}
          onChange={e => setForm({...form, slug: e.target.value})}
          style={fieldStyle} />

        <textarea placeholder="Product Description"
          value={form.description}
          onChange={e => setForm({...form, description: e.target.value})}
          style={fieldStyle} />

        <input required type="number" min="0" placeholder="Price"
          value={form.price}
          onChange={e => setForm({...form, price: e.target.value})}
          style={fieldStyle} />

        <input required type="number" min="0" placeholder="Stock"
          value={form.stock}
          onChange={e => setForm({...form, stock: e.target.value})}
          style={fieldStyle} />

        <select required value={form.categoryId}
          onChange={e => setForm({...form, categoryId: e.target.value})}
          style={fieldStyle}>
          <option value="">Select Category</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <textarea placeholder="Image URLs (one URL per line)"
          value={form.images}
          onChange={e => setForm({...form, images: e.target.value})}
          style={fieldStyle} />

        <div style={{ display: 'flex', gap: 10 }}>
          <button disabled={loading || !categories.length} type="submit"
            style={buttonStyle}>
            {loading ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm} style={cancelStyle}>
              Cancel
            </button>
          )}
        </div>

        {!categories.length && (
          <p style={{ color: 'red' }}>Please add a category before adding products.</p>
        )}
      </form>

      <div style={{ background: 'white', padding: 22, borderRadius: 10 }}>
        <h2 style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 15 }}>
          All Products ({products.length})
        </h2>

        {products.map(p => (
          <div key={p.id} style={{
            borderBottom: '1px solid #ddd',
            padding: '15px 0',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 15,
            flexWrap: 'wrap',
          }}>
            <div>
              <strong>{p.name}</strong>
              <p>₹{p.price} | Stock: {p.stock}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => editProduct(p)} style={buttonStyle}>
                Edit
              </button>
              <button onClick={() => deleteProduct(p.id)} style={deleteStyle}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const fieldStyle = {
  width: '100%',
  padding: 12,
  border: '1px solid #ddd',
  borderRadius: 6,
  color: '#111',
};

const buttonStyle = {
  background: '#111827',
  color: 'white',
  padding: '10px 16px',
  border: 0,
  borderRadius: 6,
  cursor: 'pointer',
};

const cancelStyle = {
  background: '#6b7280',
  color: 'white',
  padding: '10px 16px',
  border: 0,
  borderRadius: 6,
  cursor: 'pointer',
};

const deleteStyle = {
  background: '#dc2626',
  color: 'white',
  padding: '10px 16px',
  border: 0,
  borderRadius: 6,
  cursor: 'pointer',
};
