import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { formatCurrency, resolveImageUrl } from '../utils/formatters';

const CartItem = ({ item, onUpdateQty, onRemove, disabled = false }) => {
  const { product, quantity, selectedVariant, lineTotal } = item;

  return (
    <div className="cart-item-row">
      <Link to={`/products/${product._id}`}>
        <img
          src={resolveImageUrl(product.images?.[0])}
          alt={product.name}
          className="cart-item-img"
        />
      </Link>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
              {product.brand}
            </span>
            <Link
              to={`/products/${product._id}`}
              style={{ display: 'block', fontWeight: 600, fontSize: '0.98rem', marginBottom: '4px' }}
            >
              {product.name}
            </Link>
            {(selectedVariant?.size || selectedVariant?.color) && (
              <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '6px' }}>
                {selectedVariant.size && <span>Size: {selectedVariant.size} </span>}
                {selectedVariant.color && <span>• Color: {selectedVariant.color}</span>}
              </div>
            )}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{formatCurrency(lineTotal)}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              {formatCurrency(product.discountedPrice)} each
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '12px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="qty-stepper">
              <button
                type="button"
                disabled={disabled || quantity <= 1}
                onClick={() => onUpdateQty(item._id, quantity - 1)}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                disabled={disabled || quantity >= product.stock}
                onClick={() => onUpdateQty(item._id, quantity + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <span style={{ fontSize: '0.78rem', color: product.stock <= 5 ? '#d97706' : '#059669' }}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#e11d48' }}
            disabled={disabled}
            onClick={() => onRemove(item._id)}
          >
            <Trash2 size={15} /> Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
