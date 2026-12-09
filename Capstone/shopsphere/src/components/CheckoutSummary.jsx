import { formatCurrency } from '../utils/formatters';

const CheckoutSummary = ({ totals, itemCount, actionButton = null }) => {
  return (
    <div className="card" style={{ position: 'sticky', top: '86px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
        Price Details ({itemCount} {itemCount === 1 ? 'item' : 'items'})
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.92rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#475569' }}>Total MRP</span>
          <span>{formatCurrency(totals.subtotal)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
          <span>Discount on MRP</span>
          <span>-{formatCurrency(totals.discount)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#475569' }}>Delivery Charges</span>
          <span style={{ color: totals.shipping === 0 ? '#059669' : '#0f172a', fontWeight: 600 }}>
            {totals.shipping === 0 ? 'FREE' : formatCurrency(totals.shipping)}
          </span>
        </div>

        {totals.shipping > 0 && (
          <div style={{ fontSize: '0.78rem', color: '#64748b', background: '#f8fafc', padding: '8px', borderRadius: '6px' }}>
            Add items worth {formatCurrency((totals.freeShippingThreshold || 499) - totals.discountedSubtotal)} more for FREE delivery.
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '6px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800 }}>
          <span>Total Payable</span>
          <span>{formatCurrency(totals.total)}</span>
        </div>

        {totals.discount > 0 && (
          <div style={{ fontSize: '0.82rem', color: '#059669', fontWeight: 600 }}>
            You save {formatCurrency(totals.discount)} on this order!
          </div>
        )}
      </div>

      {actionButton && <div style={{ marginTop: '18px' }}>{actionButton}</div>}
    </div>
  );
};

export default CheckoutSummary;
