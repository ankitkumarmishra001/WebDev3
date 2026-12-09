import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, Plus, Trash2 } from 'lucide-react';
import { adminService, productService, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminProductForm = ({ mode = 'add' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    discount: 0,
    categoryId: '',
    brand: '',
    stock: 10,
    featured: false,
    status: 'active',
    imagesText: '',
    variants: [],
  });

  useEffect(() => {
    adminService
      .getCategories()
      .then((res) => {
        const cats = res.categories || [];
        setCategories(cats);
        if (mode === 'add' && cats.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: prev.categoryId || cats[0]._id }));
        }
      })
      .catch(() => {});
  }, [mode]);

  useEffect(() => {
    if (mode === 'edit' && id) {
      productService
        .getById(id)
        .then((res) => {
          const p = res.product;
          setForm({
            name: p.name || '',
            description: p.description || '',
            price: p.price || 0,
            discount: p.discount || 0,
            categoryId: p.categoryId?._id || p.categoryId || '',
            brand: p.brand || '',
            stock: p.stock ?? 0,
            featured: Boolean(p.featured),
            status: p.status || 'active',
            imagesText: (p.images || []).join('\n'),
            variants: p.variants || [],
          });
        })
        .catch((err) => showToast(getApiErrorMessage(err), 'error'))
        .finally(() => setLoading(false));
    }
  }, [mode, id, showToast]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminService.uploadImage(file);
      setForm((prev) => ({
        ...prev,
        imagesText: prev.imagesText ? `${prev.imagesText}\n${res.imageUrl}` : res.imageUrl,
      }));
      showToast('Image uploaded!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const addVariantRow = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { size: '', color: '', stock: 5 }],
    }));
  };

  const updateVariant = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: val } : v)),
    }));
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const images = form.imagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (images.length === 0) {
      showToast('Please provide at least one image URL or upload an image.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        discount: Number(form.discount) || 0,
        categoryId: form.categoryId,
        brand: form.brand,
        stock: Number(form.stock),
        featured: form.featured,
        status: form.status,
        images,
        variants: form.variants.map((v) => ({
          size: v.size || '',
          color: v.color || '',
          stock: Number(v.stock) || 0,
        })),
      };

      if (mode === 'edit') {
        await productService.update(id, payload);
        showToast('Product updated successfully!', 'success');
      } else {
        await productService.create(payload);
        showToast('Product created successfully!', 'success');
      }
      navigate('/admin/products');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="skeleton" style={{ height: '360px', width: '100%' }} />;
  }

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <Link to="/admin/products" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to Products
        </Link>
      </div>

      <div className="card" style={{ maxWidth: '820px' }}>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '20px' }}>
          {mode === 'edit' ? 'Edit Product' : 'Add New Product'}
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Sony WH-1000XM5 Headphones"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Brand *</label>
              <input
                className="form-control"
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="e.g. Sony"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-control"
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Price (₹) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Discount (%)</label>
              <input
                type="number"
                min="0"
                max="95"
                className="form-control"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Stock Quantity *</label>
              <input
                type="number"
                min="0"
                className="form-control"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-control"
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Product Image URLs (one per line) *</label>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <textarea
              className="form-control"
              rows={3}
              required
              value={form.imagesText}
              onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span className="form-label">Variants (Size / Colour)</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={addVariantRow}>
                <Plus size={14} /> Add Variant
              </button>
            </div>
            {form.variants.map((v, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 90px auto', gap: '8px', marginBottom: '8px' }}>
                <input
                  className="form-control"
                  placeholder="Size (e.g. M, 128GB)"
                  value={v.size}
                  onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                />
                <input
                  className="form-control"
                  placeholder="Colour (e.g. Black)"
                  value={v.color}
                  onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                />
                <input
                  type="number"
                  className="form-control"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeVariant(idx)}>
                  <Trash2 size={15} color="#e11d48" />
                </button>
              </div>
            ))}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Mark as Featured Product (shows in Trending Products)
          </label>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Saving Product...' : mode === 'edit' ? 'Update Product' : 'Create Product'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminProductForm;
