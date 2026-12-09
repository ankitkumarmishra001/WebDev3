import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2 } from 'lucide-react';
import PriceDisplay from './PriceDisplay';
import { resolveImageUrl } from '../utils/formatters';

const WishlistItem = ({ product, onMoveToCart, onRemove, busy = false }) => {
  const outOfStock = product.stock <= 0;

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`} className="product-card-img-wrap">
        <img src={resolveImageUrl(product.images?.[0])} alt={product.name} />
        {outOfStock && <span className="stock-badge-out">Out of Stock</span>}
      </Link>
      <div className="product-card-body">
        <span className="product-brand">{product.brand}</span>
        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>
        <PriceDisplay price={product.price} discount={product.discount} />

        <div style={{ fontSize: '0.78rem', color: outOfStock ? '#e11d48' : '#059669', fontWeight: 600 }}>
          {outOfStock ? 'Currently unavailable' : `In Stock (${product.stock} available)`}
        </div>

        <div className="product-card-footer" style={{ flexDirection: 'row', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-amber btn-sm"
            style={{ flex: 1 }}
            disabled={outOfStock || busy}
            onClick={() => onMoveToCart(product)}
          >
            <ShoppingCart size={14} /> Move to Cart
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={busy}
            onClick={() => onRemove(product._id)}
            aria-label="Remove from wishlist"
          >
            <Trash2 size={14} color="#e11d48" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default WishlistItem;
