import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import PriceDisplay from './PriceDisplay';
import RatingStars from './RatingStars';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { resolveImageUrl } from '../utils/formatters';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);

  const wishlisted = isInWishlist(product._id);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || adding) return;
    setAdding(true);
    const defaultVariant =
      product.variants && product.variants.length > 0
        ? {
            size: product.variants[0].size || '',
            color: product.variants[0].color || '',
          }
        : {};
    await addToCart(product._id, 1, defaultVariant);
    setAdding(false);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product._id);
  };

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`} className="product-card-img-wrap">
        <img src={resolveImageUrl(product.images?.[0])} alt={product.name} loading="lazy" />
        {product.discount > 0 && (
          <span className="discount-badge">-{product.discount}%</span>
        )}
        {outOfStock && <span className="stock-badge-out">Out of Stock</span>}
        <button
          type="button"
          className={`wishlist-icon-btn ${wishlisted ? 'active' : ''}`}
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className="product-card-body">
        <span className="product-brand">{product.brand}</span>
        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} />

        <div className="product-card-footer">
          <PriceDisplay price={product.price} discount={product.discount} />
          <button
            type="button"
            className={`btn btn-sm btn-block ${outOfStock ? 'btn-outline' : 'btn-amber'}`}
            disabled={outOfStock || adding}
            onClick={handleAddToCart}
          >
            <ShoppingCart size={15} />
            {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
