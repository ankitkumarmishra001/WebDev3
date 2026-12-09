import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import WishlistItem from '../components/WishlistItem';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Wishlist = () => {
  const { isAuthenticated } = useAuth();
  const { products, loading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [busyId, setBusyId] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <Heart size={46} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ marginBottom: '8px' }}>Sign in to view your Wishlist</h2>
          <p style={{ color: '#64748b', marginBottom: '18px' }}>
            Save your favourite products and move them to your cart anytime.
          </p>
          <Link to="/login" state={{ from: '/wishlist' }} className="btn btn-primary">
            Sign In Now
          </Link>
        </div>
      </div>
    );
  }

  const handleMoveToCart = async (product) => {
    setBusyId(product._id);
    const ok = await addToCart(product._id, 1);
    if (ok) {
      await toggleWishlist(product._id);
    }
    setBusyId('');
  };

  return (
    <div className="container page-section">
      <div className="section-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
          My Wishlist ({products.length})
        </h1>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: '260px', width: '100%' }} />
      ) : products.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '56px 20px' }}>
          <Heart size={50} color="#94a3b8" style={{ margin: '0 auto 14px' }} />
          <h2 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Your Wishlist is Empty</h2>
          <p style={{ color: '#64748b', marginBottom: '20px' }}>
            Tap the heart icon on any product to save it for later.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Discover Products <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <WishlistItem
              key={product._id}
              product={product}
              busy={busyId === product._id}
              onMoveToCart={handleMoveToCart}
              onRemove={toggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
