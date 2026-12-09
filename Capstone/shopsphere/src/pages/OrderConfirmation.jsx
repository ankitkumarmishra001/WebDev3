import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { orderService } from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';

const OrderConfirmation = () => {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && id) {
      orderService
        .getById(id)
        .then((data) => setOrder(data.order))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) {
    return (
      <div className="container page-section">
        <div className="skeleton" style={{ height: '300px', width: '100%' }} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <h2>Order Not Found</h2>
          <Link to="/orders" className="btn btn-primary" style={{ marginTop: '14px' }}>
            Go to My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <div className="card" style={{ maxWidth: '680px', margin: '0 auto', padding: '32px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <CheckCircle2 size={58} color="#059669" style={{ margin: '0 auto 12px' }} />
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '6px' }}>
            Order Confirmed!
          </h1>
          <p style={{ color: '#475569' }}>
            Thank you for shopping with ShopSphere. Your order has been saved and is being processed.
          </p>
        </div>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '16px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginBottom: '20px',
            fontSize: '0.88rem',
          }}
        >
          <div>
            <div style={{ color: '#64748b' }}>Order Reference</div>
            <strong>{order.orderReference}</strong>
          </div>
          <div>
            <div style={{ color: '#64748b' }}>Order Date</div>
            <strong>{formatDate(order.createdAt)}</strong>
          </div>
          <div>
            <div style={{ color: '#64748b' }}>Payment Method</div>
            <strong>
              {order.paymentMethod} ({order.paymentStatus})
            </strong>
          </div>
          <div>
            <div style={{ color: '#64748b' }}>Transaction Ref</div>
            <strong>{order.paymentTransactionRef}</strong>
          </div>
        </div>

        <div style={{ marginBottom: '20px', fontSize: '0.9rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>Delivery To</h3>
          <p style={{ color: '#475569' }}>
            <strong>{order.addressSnapshot.fullName}</strong> ({order.addressSnapshot.mobile})<br />
            {order.addressSnapshot.houseDetails}, {order.addressSnapshot.street},{' '}
            {order.addressSnapshot.locality}, {order.addressSnapshot.city},{' '}
            {order.addressSnapshot.state} - {order.addressSnapshot.postalCode}
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.15rem', paddingTop: '14px', borderTop: '1px solid #e2e8f0', marginBottom: '22px' }}>
          <span>Total Amount</span>
          <span>{formatCurrency(order.total)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link to={`/orders/${order._id}`} className="btn btn-primary">
            <Package size={16} /> Track Order Details
          </Link>
          <Link to="/products" className="btn btn-outline">
            Continue Shopping <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
