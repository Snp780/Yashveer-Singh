'use client';

import { useMemo, useState } from 'react';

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

type Category = { id: string; name: string };
type StockFilter = 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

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
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('ALL');
  const [form, setForm] = useState({
    name: '', slug: '', description: '', price: '0', stock: '0',
    categoryId: categories[0]?.id || '', images: '',
  });

  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);

  const visibleProducts = useMemo(() => products.filter(p => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    const matchesStock =
      stockFilter === 'ALL' ||
      (stockFilter === 'IN_STOCK' && p.stock > 5) ||
      (stockFilter === 'LOW_STOCK' && p.stock > 0 && p.stock <= 5) ||
      (stockFilter === 'OUT_OF_STOCK' && p.stock === 0);
    return matchesSearch && matchesStock;
  }), [products, search, stockFilter]);

  function resetForm() {
    setEditingId('');
    setForm({ name: '', slug: '', description: '', price: '0', stock: '0', categoryId: categories[0]?.id || '', images: '' });
  }

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          throw new Error('Only JPG, PNG and WebP images are supported.');
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error('Each image must be 5 MB or smaller.');
        }
        const body = new FormData();
        body.append('file', file);
        const response = await fetch('/api/upload', { method: 'POST', body });
        const result = await response.json();
        if (!response.ok || !result.url) throw new Error(result.error || 'Image upload failed.');
        uploaded.push(result.url);
      }
      setForm(current => ({
        ...current,
        images: [...current.images.split('\\n').map(x => x.trim()).filter(Boolean), ...uploaded].join('\\n'),
      }));
      alert(uploaded.length + ' image(s) uploaded successfully.');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  function editProduct(p: Product) {
    setEditingId(p.id);
    setForm({ name: p.name, slug: p.slug, description: p.description, price: String(p.price), stock: String(p.stock), categoryId: p.categoryId, images: p.images.join('\n') });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock), images: form.images.split('\n').map(x => x.trim()).filter(Boolean) };
      const response = await fetch('/api/products', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Save failed');
      if (editingId) setProducts(old => old.map(p => p.id === editingId ? result.product : p));
      else setProducts(old => [result.product, ...old]);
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
        method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }),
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
    <div style={{ color: '#172033' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Products & Inventory</h1>
      <p style={{ color: '#64748b', marginBottom: 22 }}>Manage product details and monitor available stock.</p>

      <div style={statsGrid}>
        <Stat label="Total Products" value={products.length} />
        <Stat label="Total Stock Units" value={totalUnits} />
        <Stat label="Low Stock (1–5)" value={lowStockCount} tone={lowStockCount ? '#b45309' : '#15803d'} />
        <Stat label="Out of Stock" value={outOfStockCount} tone={outOfStockCount ? '#b91c1c' : '#15803d'} />
      </div>

      <form onSubmit={saveProduct} style={panel}>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 5 }}>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
        <p style={{ color: '#64748b', fontSize: 12, marginBottom: 12 }}>Stock quantity is updated here and reflected in the store.</p>
        <input required placeholder="Product Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={fieldStyle} />
        <input required placeholder="Product Slug (example: sleek-shirt)" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} style={fieldStyle} />
        <textarea placeholder="Product Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={fieldStyle} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
          <label style={labelStyle}>Selling Price (₹)<input required type="number" min="0" step="1" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={fieldStyle} /></label>
          <label style={labelStyle}>Available Stock<input required type="number" min="0" step="1" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} style={fieldStyle} /></label>
        </div>
        <select required value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} style={fieldStyle}>
          <option value="">Select Category</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div style={{ display: 'grid', gap: 8 }}>
          <label style={labelStyle}>Product Images
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={e => { void uploadImages(e.target.files); e.currentTarget.value = ''; }}
              style={{ ...fieldStyle, cursor: uploading ? 'wait' : 'pointer' }}
            />
          </label>
          <p style={{ color: '#64748b', fontSize: 12, margin: 0 }}>
            {uploading ? 'Uploading images...' : 'Choose one or more JPG, PNG or WebP images (max 5 MB each). Images upload to Cloudinary automatically.'}
          </p>
          <textarea aria-label="Uploaded image URLs" placeholder="Uploaded image URLs will appear here (one URL per line)" value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} style={fieldStyle} />
          {form.images.split('\\n').filter(Boolean).length > 0 && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {form.images.split('\\n').filter(Boolean).map((url, index) => (
                <div key={url + index} style={{ width: 92 }}>
                  <img src={url} alt={'Product image ' + (index + 1)} style={{ width: 92, height: 92, objectFit: 'contain', border: '1px solid #e5e7eb', borderRadius: 8, background: '#fff' }} />
                  <button type="button" onClick={() => setForm(current => ({ ...current, images: current.images.split('\\n').filter((_, i) => i !== index).join('\\n') }))} style={{ ...deleteStyle, width: '100%', padding: '5px 8px', marginTop: 4, fontSize: 11 }}>Remove</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button disabled={loading || !categories.length} type="submit" style={buttonStyle}>{loading ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}</button>
          {editingId && <button type="button" onClick={resetForm} style={cancelStyle}>Cancel</button>}
        </div>
        {!categories.length && <p style={{ color: '#b91c1c' }}>Please add a category before adding products.</p>}
      </form>

      <section style={panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 15 }}>
          <div><h2 style={{ fontSize: 20, fontWeight: 800 }}>Inventory List</h2><p style={{ color: '#64748b', fontSize: 12 }}>{visibleProducts.length} products shown</p></div>
          <input aria-label="Search products" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...fieldStyle, width: 240, margin: 0 }} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 15 }}>
          {([
            ['ALL', 'All Products'], ['IN_STOCK', 'In Stock'], ['LOW_STOCK', 'Low Stock'], ['OUT_OF_STOCK', 'Out of Stock'],
          ] as [StockFilter, string][]).map(([key, label]) => (
            <button key={key} type="button" onClick={() => setStockFilter(key)} style={{ ...filterButton, background: stockFilter === key ? '#111827' : '#f1f5f9', color: stockFilter === key ? '#fff' : '#334155' }}>{label}</button>
          ))}
        </div>
        {visibleProducts.length === 0 && <p style={{ color: '#64748b', padding: 18 }}>No products match this filter.</p>}
        {visibleProducts.map(p => {
          const category = categories.find(c => c.id === p.categoryId)?.name || 'Uncategorised';
          const stockLabel = p.stock === 0 ? 'OUT OF STOCK' : p.stock <= 5 ? 'LOW STOCK' : 'IN STOCK';
          const stockColor = p.stock === 0 ? '#b91c1c' : p.stock <= 5 ? '#b45309' : '#15803d';
          return (
            <div key={p.id} style={productRow}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong>{p.name}</strong>
                <p style={muted}>{category} · ₹{p.price.toLocaleString('en-IN')}</p>
                <p style={{ marginTop: 5, fontSize: 13 }}>Available units: <strong>{p.stock}</strong> <span style={{ color: stockColor, fontSize: 10, fontWeight: 800, marginLeft: 7 }}>{stockLabel}</span></p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" onClick={() => editProduct(p)} style={buttonStyle}>Edit</button>
                <button type="button" onClick={() => deleteProduct(p.id)} style={deleteStyle}>Delete</button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Stat({ label, value, tone = '#172033' }: { label: string; value: number; tone?: string }) {
  return <div style={statCard}><span style={{ color: '#64748b', fontSize: 12 }}>{label}</span><strong style={{ display: 'block', fontSize: 27, marginTop: 10, color: tone }}>{value.toLocaleString('en-IN')}</strong></div>;
}

const statsGrid: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 20 };
const statCard: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 18 };
const panel: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 22, marginBottom: 20, display: 'grid', gap: 12 };
const fieldStyle: React.CSSProperties = { width: '100%', padding: 12, border: '1px solid #d1d5db', borderRadius: 7, color: '#111827', background: '#fff' };
const labelStyle: React.CSSProperties = { display: 'grid', gap: 7, color: '#475569', fontSize: 12, fontWeight: 700 };
const muted: React.CSSProperties = { color: '#64748b', fontSize: 12, marginTop: 4 };
const productRow: React.CSSProperties = { borderTop: '1px solid #e5e7eb', padding: '15px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 15, flexWrap: 'wrap' };
const buttonStyle: React.CSSProperties = { background: '#111827', color: '#fff', padding: '10px 16px', border: 0, borderRadius: 7, cursor: 'pointer', fontWeight: 700 };
const cancelStyle: React.CSSProperties = { ...buttonStyle, background: '#64748b' };
const deleteStyle: React.CSSProperties = { ...buttonStyle, background: '#b91c1c' };
const filterButton: React.CSSProperties = { border: 0, borderRadius: 20, padding: '8px 13px', cursor: 'pointer', fontSize: 12, fontWeight: 700 };
