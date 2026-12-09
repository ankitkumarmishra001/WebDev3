import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import CartItem from '../components/CartItem';
import CheckoutSummary from '../components/CheckoutSummary';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const { isAuthenticated } = useAuth();
  const { items, itemCount, totals, loading, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <ShoppingBag size={46} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ marginBottom: '8px' }}>Sign in to view your Cart</h2>
          <p style={{ color: '#64748b', marginBottom: '18px' }}>
            Your cart items are securely saved to your ShopSphere account.
          </p>
          <Link to="/login" state={{ from: '/cart' }} className="btn btn-primary">
            Sign In Now
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container page-section">
        <div className="skeleton" style={{ height: '280px', width: '100%' }} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '56px 20px' }}>
          <ShoppingBag size={52} color="#94a3b8" style={{ margin: '0 auto 14px' }} />
          <h2 style={{ fontSize: '1.35rem', marginBottom: '8px' }}>Your Shopping Cart is Empty</h2>
          <p style={{ color: '#64748b', marginBottom: '20px' }}>
            Looks like you haven&apos;t added anything to your cart yet.
          </p>
          <Link to="/products" className="btn btn-amber btn-lg">
            Start Shopping <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '20px' }}>
        Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
      </h1>

      <div className="cart-layout">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {items.map((item) => (
            <CartItem
              key={item._id}
              item={item}
              onUpdateQty={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        <CheckoutSummary
          totals={totals}
          itemCount={itemCount}
          actionButton={
            <button
              type="button"
              className="btn btn-amber btn-lg btn-block"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          }
        />
      </div>
    </div>
  );
};

export default Cart;
