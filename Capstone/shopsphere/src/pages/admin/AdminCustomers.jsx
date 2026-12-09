import { useCallback, useEffect, useState } from 'react';
import { Search, Users, Mail, Phone, CalendarDays } from 'lucide-react';
import { adminService, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

const AdminCustomers = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminService.getCustomers({ search, limit: 100 });
      setCustomers(result.customers || []);
      setTotal(result.pagination?.total ?? result.customers?.length ?? 0);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Unable to load customers.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 250);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 4 }}>Customers</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>View registered ShopSphere customer accounts.</p>
        </div>
        <div className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Users size={20} color="#2563eb" />
          <div><strong style={{ fontSize: '1.2rem' }}>{total}</strong><div style={{ color: '#64748b', fontSize: '0.75rem' }}>Customers</div></div>
        </div>
      </div>

      <div className="card" style={{ padding: 14, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Search size={18} color="#64748b" />
          <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer name, email or phone..." aria-label="Search customers" />
        </div>
      </div>

      <div className="data-table-wrap">
        {loading ? <div className="skeleton" style={{ height: 220, width: '100%' }} /> : (
          <table className="data-table">
            <thead><tr><th>Customer</th><th>Contact</th><th>Joined</th><th>Account Type</th></tr></thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer._id}>
                  <td><strong>{customer.name}</strong><div style={{ color: '#64748b', fontSize: '0.76rem' }}>ID: {customer._id}</div></td>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={13} />{customer.email}</div>{customer.phone && <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.8rem', marginTop: 4 }}><Phone size={13} />{customer.phone}</div>}</td>
                  <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CalendarDays size={14} />{formatDate(customer.createdAt)}</span></td>
                  <td><span className="status-badge status-Confirmed">Customer</span></td>
                </tr>
              ))}
              {!customers.length && <tr><td colSpan="4" style={{ textAlign: 'center', padding: 28, color: '#64748b' }}>No customers found.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};

export default AdminCustomers;
