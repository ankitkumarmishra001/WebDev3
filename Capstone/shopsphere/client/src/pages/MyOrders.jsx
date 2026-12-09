import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import OrderCard from '../components/OrderCard';
import { orderService } from '../services/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then((data) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page-section">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '20px' }}>My Orders</h1>

      {loading ? (
        <div className="skeleton" style={{ height: '240px', width: '100%' }} />
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '56px 20px' }}>
          <Package size={50} color="#94a3b8" style={{ margin: '0 auto 14px' }} />
          <h2 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Orders Yet</h2>
          <p style={{ color: '#64748b', marginBottom: '18px' }}>
            You haven&apos;t placed any orders yet. Start exploring our catalog!
          </p>
          <Link to="/products" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      ) : (
        orders.map((order) => <OrderCard key={order._id} order={order} />)
      )}
    </div>
  );
};

export default MyOrders;
