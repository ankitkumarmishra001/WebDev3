import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { formatCurrency, formatDate, resolveImageUrl } from '../utils/formatters';

const OrderCard = ({ order }) => {
  return (
    <div className="card" style={{ marginBottom: '16px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          paddingBottom: '12px',
          borderBottom: '1px solid #e2e8f0',
          marginBottom: '14px',
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
            Order #{order.orderReference}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Placed on {formatDate(order.createdAt)} • {order.paymentMethod} ({order.paymentStatus})
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className={`status-badge status-${order.orderStatus}`}>{order.orderStatus}</span>
          <span style={{ fontWeight: 800, fontSize: '1.05rem' }}>{formatCurrency(order.total)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {order.itemsSnapshot.slice(0, 2).map((item, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src={resolveImageUrl(item.image)}
              alt={item.name}
              style={{ width: '54px', height: '54px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e2e8f0' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Qty: {item.quantity} × {formatCurrency(item.discountedUnitPrice)}
              </div>
            </div>
          </div>
        ))}
        {order.itemsSnapshot.length > 2 && (
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
            +{order.itemsSnapshot.length - 2} more item(s)
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
        <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">
          View Details &amp; Track <ChevronRight size={15} />
        </Link>
      </div>
    </div>
  );
};

export default OrderCard;
