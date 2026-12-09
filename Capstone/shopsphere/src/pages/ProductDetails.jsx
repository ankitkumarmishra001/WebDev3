import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import ProductGallery from '../components/ProductGallery';
import PriceDisplay from '../components/PriceDisplay';
import RatingStars from '../components/RatingStars';
import ProductGrid from '../components/ProductGrid';
import { productService, getApiErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { addRecentlyViewed, formatDate } from '../utils/formatters';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [addingCart, setAddingCart] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await productService.getById(id);
        setProduct(data.product);
        setRelated(data.relatedProducts || []);
        setQuantity(1);

        const variants = data.product.variants || [];
        const firstSize = variants.find((v) => v.size)?.size || '';
        const firstColor = variants.find((v) => v.color)?.color || '';
        setSelectedSize(firstSize);
        setSelectedColor(firstColor);

        addRecentlyViewed(data.product);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Product not found.'));
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="container page-section">
        <div className="skeleton" style={{ height: '420px', width: '100%' }} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <h2 style={{ marginBottom: '8px' }}>Product Not Found</h2>
          <p style={{ color: '#64748b', marginBottom: '18px' }}>{error}</p>
          <Link to="/products" className="btn btn-primary">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const wishlisted = isInWishlist(product._id);
  const uniqueSizes = [...new Set((product.variants || []).map((v) => v.size).filter(Boolean))];
  const uniqueColors = [...new Set((product.variants || []).map((v) => v.color).filter(Boolean))];
  const specsEntries = product.specifications ? Object.entries(product.specifications) : [];

  const handleAddToCart = async () => {
    if (outOfStock) return;
    setAddingCart(true);
    await addToCart(product._id, quantity, {
      size: selectedSize,
      color: selectedColor,
    });
    setAddingCart(false);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    if (!isAuthenticated) {
      showToast('Please sign in to proceed to checkout.', 'info');
      navigate('/login', { state: { from: `/products/${product._id}` } });
      return;
    }
    navigate('/checkout', {
      state: {
        buyNowItem: {
          product,
          quantity,
          selectedVariant: { size: selectedSize, color: selectedColor },
        },
      },
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to write a review.', 'info');
      return;
    }
    setSubmittingReview(true);
    try {
      const data = await productService.addReview(product._id, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProduct(data.product);
      setReviewComment('');
      showToast('Thank you! Your review has been published.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container page-section">
      <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '16px' }}>
        <Link to="/">Home</Link> /{' '}
        {product.categoryId && (
          <>
            <Link to={`/category/${product.categoryId.slug}`}>{product.categoryId.name}</Link> /{' '}
          </>
        )}
        <span style={{ color: '#0f172a', fontWeight: 600 }}>{product.name}</span>
      </div>

      <div className="product-detail-grid">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          <span className="product-brand" style={{ fontSize: '0.82rem' }}>
            {product.brand}
          </span>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '6px 0 10px' }}>
            {product.name}
          </h1>

          <div style={{ marginBottom: '14px' }}>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} showStars />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <PriceDisplay price={product.price} discount={product.discount} size="lg" />
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
              Inclusive of all taxes • Free shipping on orders above ₹499
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '0.84rem',
              fontWeight: 700,
              marginBottom: '18px',
              background: outOfStock ? '#fff1f2' : '#ecfdf5',
              color: outOfStock ? '#be123c' : '#065f46',
            }}
          >
            <CheckCircle2 size={15} />
            {outOfStock ? 'Currently Out of Stock' : `In Stock (${product.stock} units available)`}
          </div>

          <p style={{ color: '#334155', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '20px' }}>
            {product.description}
          </p>

          {uniqueSizes.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div className="form-label" style={{ marginBottom: '8px' }}>
                Select Size / Edition: <strong>{selectedSize}</strong>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {uniqueSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`variant-chip ${selectedSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {uniqueColors.length > 0 && (
            <div style={{ marginBottom: '18px' }}>
              <div className="form-label" style={{ marginBottom: '8px' }}>
                Select Colour: <strong>{selectedColor}</strong>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {uniqueColors.map((clr) => (
                  <button
                    key={clr}
                    type="button"
                    className={`variant-chip ${selectedColor === clr ? 'active' : ''}`}
                    onClick={() => setSelectedColor(clr)}
                  >
                    {clr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!outOfStock && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <span className="form-label">Quantity:</span>
              <div className="qty-stepper">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
            <button
              type="button"
              className="btn btn-amber btn-lg"
              style={{ flex: 1, minWidth: '170px' }}
              disabled={outOfStock || addingCart}
              onClick={handleAddToCart}
            >
              <ShoppingCart size={18} />
              {addingCart ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: 1, minWidth: '170px' }}
              disabled={outOfStock}
              onClick={handleBuyNow}
            >
              <Zap size={18} /> Buy Now
            </button>

            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => toggleWishlist(product._id)}
              aria-label="Wishlist"
            >
              <Heart size={18} fill={wishlisted ? '#e11d48' : 'none'} color={wishlisted ? '#e11d48' : 'currentColor'} />
            </button>
          </div>

          {/* Delivery & Guarantees */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '12px',
              padding: '14px',
              background: '#f8fafc',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginBottom: '22px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <Truck size={18} color="#2563eb" />
              <span>Estimated delivery in 2–4 business days</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <RotateCcw size={18} color="#2563eb" />
              <span>7-Day Easy Replacement</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <ShieldCheck size={18} color="#2563eb" />
              <span>100% Authentic Brand Warranty</span>
            </div>
          </div>

          {specsEntries.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '10px' }}>
                Product Specifications
              </h3>
              <table className="data-table" style={{ border: '1px solid #e2e8f0' }}>
                <tbody>
                  {specsEntries.map(([key, val]) => (
                    <tr key={key}>
                      <th style={{ width: '38%' }}>{key}</th>
                      <td>{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="page-section">
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          {isAuthenticated && (
            <form
              onSubmit={handleReviewSubmit}
              style={{
                padding: '16px',
                background: '#f8fafc',
                borderRadius: '8px',
                marginBottom: '20px',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '10px', fontSize: '0.92rem' }}>
                Write a Review
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <select
                    className="form-control"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars — Excellent</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Your Comment</label>
                  <input
                    className="form-control"
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={submittingReview}>
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {product.reviews && product.reviews.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {product.reviews.map((rev, idx) => (
                <div key={idx} style={{ paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong>{rev.userName}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <RatingStars rating={rev.rating} showStars />
                  <p style={{ marginTop: '6px', fontSize: '0.9rem', color: '#334155' }}>
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              No written reviews yet. Be the first to review this product!
            </p>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="page-section">
          <div className="section-header">
            <h2 className="section-title">Related Products</h2>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
