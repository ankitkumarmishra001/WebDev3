import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardStats from '../../components/DashboardStats';
import { adminService } from '../../services/api';
import { formatCurrency, formatDate, resolveImageUrl } from '../../utils/formatters';

const STATUS_COLORS = {
  Placed: '#f59e0b',
  Confirmed: '#2563eb',
  Shipped: '#7c3aed',
  Delivered: '#059669',
  Cancelled: '#e11d48',
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="skeleton" style={{ height: '400px', width: '100%' }} />;
  }

  if (!data) {
    return <div className="card">Failed to load admin analytics.</div>;
  }

  const maxRevenue = Math.max(...(data.monthlyRevenue || []).map((m) => m.revenue), 1);
  const totalStatusCount = Math.max(
    (data.orderStatusDistribution || []).reduce((s, d) => s + d.count, 0),
    1
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Admin Dashboard</h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
            Real-time overview of sales, inventory, and customer orders.
          </p>
        </div>
        <Link to="/admin/products/add" className="btn btn-primary">
          + Add New Product
        </Link>
      </div>

      <DashboardStats stats={data.stats} />

      {/* Charts Row */}
      <div className="form-grid-2" style={{ marginBottom: '24px' }}>
        {/* Monthly Revenue Bar Chart */}
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
            Monthly Revenue &amp; Sales Overview
          </h2>
          {data.monthlyRevenue.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>No revenue data yet.</p>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', height: '190px', paddingTop: '16px' }}>
              {data.monthlyRevenue.map((m) => {
                const heightPct = Math.max(12, Math.round((m.revenue / maxRevenue) * 100));
                return (
                  <div
                    key={m.label}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      height: '100%',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      {formatCurrency(m.revenue)}
                    </div>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '52px',
                        height: `${heightPct}%`,
                        background: 'linear-gradient(180deg, #2563eb, #1e40af)',
                        borderRadius: '6px 6px 0 0',
                        transition: 'height 0.3s ease',
                      }}
                      title={`${m.label}: ${formatCurrency(m.revenue)} (${m.orders} orders)`}
                    />
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '6px', textAlign: 'center' }}>
                      {m.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Status Distribution */}
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
            Order Status Distribution
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(data.orderStatusDistribution || []).map((item) => {
              const pct = Math.round((item.count / totalStatusCount) * 100);
              return (
                <div key={item.status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600 }}>{item.status}</span>
                    <span style={{ color: '#64748b' }}>
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: STATUS_COLORS[item.status] || '#2563eb',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Selling & Low Stock */}
      <div className="form-grid-2" style={{ marginBottom: '24px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px' }}>
            Top-Selling Products
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(data.topSellingProducts || []).map((p) => (
              <div
                key={p._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #f1f5f9',
                }}
              >
                <img
                  src={resolveImageUrl(p.images?.[0])}
                  alt={p.name}
                  style={{ width: '42px', height: '42px', borderRadius: '6px', objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{p.brand}</div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.82rem' }}>
                  <strong>{p.soldCount} sold</strong>
                  <div style={{ color: '#64748b' }}>{formatCurrency(p.price)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px' }}>
            Low-Stock Products (≤ 10 units)
          </h2>
          {(data.lowStockProducts || []).length === 0 ? (
            <p style={{ color: '#059669', fontSize: '0.9rem' }}>All products have healthy stock levels.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{p.name}</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{p.brand}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        background: p.stock === 0 ? '#ffe4e6' : '#fef3c7',
                        color: p.stock === 0 ? '#9f1239' : '#92400e',
                      }}
                    >
                      {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                    </span>
                    <Link to={`/admin/products/edit/${p._id}`} className="btn btn-outline btn-sm">
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="data-table-wrap">
        <div style={{ padding: '16px 18px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Orders</h2>
          <Link to="/admin/orders" className="section-link">
            Manage All Orders
          </Link>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Order Ref</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(data.recentOrders || []).map((o) => (
              <tr key={o._id}>
                <td><strong>{o.orderReference}</strong></td>
                <td>{o.userId?.name || o.addressSnapshot?.fullName}</td>
                <td>{formatDate(o.createdAt)}</td>
                <td>{o.paymentMethod} ({o.paymentStatus})</td>
                <td><strong>{formatCurrency(o.total)}</strong></td>
                <td>
                  <span className={`status-badge status-${o.orderStatus}`}>{o.orderStatus}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
