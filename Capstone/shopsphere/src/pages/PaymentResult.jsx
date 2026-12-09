import { useLocation, Link } from 'react-router-dom';
import { XCircle, RotateCcw } from 'lucide-react';

const PaymentResult = () => {
  const location = useLocation();
  const state = location.state || {};

  return (
    <div className="container page-section">
      <div className="card" style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center', padding: '36px 24px' }}>
        <XCircle size={56} color="#e11d48" style={{ margin: '0 auto 14px' }} />
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>
          Demo Payment Failed
        </h1>
        <p style={{ color: '#475569', marginBottom: '16px', fontSize: '0.94rem' }}>
          {state.message || 'The simulated payment transaction was declined. No amount was charged.'}
        </p>

        {state.transactionRef && (
          <div
            style={{
              background: '#f8fafc',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              marginBottom: '20px',
            }}
          >
            <div><strong>Method:</strong> {state.paymentMethod}</div>
            <div><strong>Reference:</strong> {state.transactionRef}</div>
            <div><strong>Status:</strong> Failed (Simulation)</div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <Link to="/checkout" className="btn btn-primary">
            <RotateCcw size={16} /> Retry Checkout
          </Link>
          <Link to="/cart" className="btn btn-outline">
            Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;
