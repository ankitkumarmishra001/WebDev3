import { Check, XCircle } from 'lucide-react';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

const OrderTracker = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '14px',
          borderRadius: '8px',
          background: '#fff1f2',
          color: '#9f1239',
          fontWeight: 600,
        }}
      >
        <XCircle size={20} />
        This order has been cancelled.
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(status);

  return (
    <div className="order-tracker">
      {STEPS.map((step, idx) => {
        const isDone = idx <= currentIdx;
        return (
          <div key={step} className={`tracker-step ${isDone ? 'done' : ''}`}>
            <div className="tracker-dot">{isDone ? <Check size={14} /> : idx + 1}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: isDone ? 700 : 500, color: isDone ? '#0f172a' : '#64748b' }}>
              {step}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTracker;
