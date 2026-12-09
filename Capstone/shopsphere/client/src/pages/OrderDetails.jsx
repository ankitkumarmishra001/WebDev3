import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, XCircle } from 'lucide-react';
import OrderTracker from '../components/OrderTracker';
import ConfirmDialog from '../components/ConfirmDialog';
import { orderService, getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, resolveImageUrl } from '../utils/formatters';

const OrderDetails = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    orderService
      .getById(id)
      .then((data) => setOrder(data.order))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const data = await orderService.cancel(order._id);
      setOrder(data.order);
      showToast('Order cancelled and stock restored.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setCancelling(false);
      setConfirmOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <div className="skeleton" style={{ height: '320px', width: '100%' }} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <h2>Order Not Found</h2>
          <Link to="/orders" className="btn btn-primary" style={{ marginTop: '12px' }}>
            Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);

  return (
    <div className="container page-section">
      <div style={{ marginBottom: '16px' }}>
        <Link to="/orders" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Order #{order.orderReference}</h1>
            <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
              Placed on {formatDate(order.createdAt)}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className={`status-badge status-${order.orderStatus}`}>{order.orderStatus}</span>
            {canCancel && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ color: '#e11d48', borderColor: '#fecdd3' }}
                onClick={() => setConfirmOpen(true)}
              >
                <XCircle size={15} /> Cancel Order
              </button>
            )}
          </div>
        </div>

        <OrderTracker status={order.orderStatus} />

        {order.statusHistory && order.statusHistory.length > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '8px' }}>Tracking History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.84rem' }}>
              {order.statusHistory.map((h, i) => (
                <div key={i} style={{ color: '#475569' }}>
                  <strong>{h.status}</strong> — {h.note} ({formatDate(h.updatedAt)})
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="form-grid-2" style={{ marginBottom: '20px' }}>
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px' }}>Delivery Address</h3>
          <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.6 }}>
            <strong>{order.addressSnapshot.fullName}</strong><br />
            {order.addressSnapshot.houseDetails}, {order.addressSnapshot.street}<br />
            {order.addressSnapshot.locality}, {order.addressSnapshot.city}<br />
            {order.addressSnapshot.state} - {order.addressSnapshot.postalCode}, {order.addressSnapshot.country}<br />
            Mobile: {order.addressSnapshot.mobile}
          </p>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px' }}>Payment &amp; Summary</h3>
          <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div><strong>Method:</strong> {order.paymentMethod}</div>
            <div><strong>Payment Status:</strong> {order.paymentStatus}</div>
            <div><strong>Txn Ref:</strong> {order.paymentTransactionRef}</div>
            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
              <span>Discount</span>
              <span>-{formatCurrency(order.discount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem' }}>
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px' }}>
          Ordered Items ({order.itemsSnapshot.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {order.itemsSnapshot.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                paddingBottom: '12px',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <img
                src={resolveImageUrl(item.image)}
                alt={item.name}
                style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '8px' }}
              />
              <div style={{ flex: 1 }}>
                <Link to={`/products/${item.productId}`} style={{ fontWeight: 600 }}>
                  {item.name}
                </Link>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  Qty: {item.quantity} × {formatCurrency(item.discountedUnitPrice)}
                  {item.selectedVariant?.size ? ` • Size: ${item.selectedVariant.size}` : ''}
                  {item.selectedVariant?.color ? ` • Color: ${item.selectedVariant.color}` : ''}
                </div>
              </div>
              <div style={{ fontWeight: 700 }}>{formatCurrency(item.lineTotal)}</div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel Order?"
        message={`Are you sure you want to cancel order #${order.orderReference}?`}
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default OrderDetails;
