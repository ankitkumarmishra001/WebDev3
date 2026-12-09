import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { adminService, productService, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, resolveImageUrl } from '../../utils/formatters';

const AdminProducts = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState('');
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getProducts({ search, limit: 50 });
      setProducts(data.products || []);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await productService.remove(deleteId);
      setProducts((prev) => prev.filter((p) => p._id !== deleteId));
      showToast('Product deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
      setDeleteId('');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Manage Products</h1>
        <Link to="/admin/products/add" className="btn btn-primary">
          <Plus size={17} /> Add Product
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '18px', padding: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '400px' }}>
          <Search size={18} color="#64748b" />
          <input
            className="form-control"
            placeholder="Search products by name or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="data-table-wrap">
        {loading ? (
          <div className="skeleton" style={{ height: '240px', width: '100%' }} />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={resolveImageUrl(p.images?.[0])}
                        alt={p.name}
                        style={{ width: '42px', height: '42px', borderRadius: '6px', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.categoryId?.name || '—'}</td>
                  <td><strong>{formatCurrency(p.price)}</strong></td>
                  <td>{p.discount}%</td>
                  <td>
                    <span style={{ fontWeight: 700, color: p.stock <= 5 ? '#e11d48' : '#059669' }}>
                      {p.stock}
                    </span>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        background: p.status === 'active' ? '#d1fae5' : '#f1f5f9',
                        color: p.status === 'active' ? '#065f46' : '#475569',
                      }}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link to={`/admin/products/edit/${p._id}`} className="btn btn-outline btn-sm">
                        <Edit size={14} /> Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: '#e11d48' }}
                        onClick={() => setDeleteId(p._id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Product?"
        message="This will permanently remove the product from the database. Are you sure?"
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId('')}
      />
    </div>
  );
};

export default AdminProducts;
