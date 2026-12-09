import { IndianRupee, ShoppingCart, Package, Users, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const DashboardStats = ({ stats }) => {
  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue || 0),
      icon: <IndianRupee size={22} color="#2563eb" />,
      bg: '#eff6ff',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders || 0,
      icon: <ShoppingCart size={22} color="#7c3aed" />,
      bg: '#f5f3ff',
    },
    {
      label: 'Total Products',
      value: stats.totalProducts || 0,
      icon: <Package size={22} color="#059669" />,
      bg: '#ecfdf5',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers || 0,
      icon: <Users size={22} color="#0284c7" />,
      bg: '#f0f9ff',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders || 0,
      icon: <Clock size={22} color="#d97706" />,
      bg: '#fffbeb',
    },
    {
      label: 'Delivered Orders',
      value: stats.deliveredOrders || 0,
      icon: <CheckCircle2 size={22} color="#059669" />,
      bg: '#ecfdf5',
    },
    {
      label: 'Low Stock Alerts',
      value: stats.lowStockCount || 0,
      icon: <AlertTriangle size={22} color="#e11d48" />,
      bg: '#fff1f2',
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div key={c.label} className="stat-card">
          <div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>{c.label}</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '4px' }}>{c.value}</div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: c.bg,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {c.icon}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
