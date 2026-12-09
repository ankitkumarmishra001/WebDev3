import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  User,
  LogOut,
  Package,
  LayoutDashboard,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import SearchBar from './SearchBar';
import CategoryNavigation from './CategoryNavigation';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <>
      <div className="promo-top-bar">
        Free Express Delivery on orders above <strong>₹499</strong> | Up to <strong>38% OFF</strong> on Top Brands — <strong>ShopSphere Mega Deals</strong>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <Link to="/" className="brand-logo">
              <span className="brand-logo-badge">
                <ShoppingBag size={20} />
              </span>
              <span>
                Shop<em>Sphere</em>
              </span>
            </Link>
          </div>

          <SearchBar />

          <div className="nav-actions">
            {isAuthenticated ? (
              <div className="dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className="nav-action-link"
                  onClick={() => setDropdownOpen((o) => !o)}
                >
                  <User size={19} />
                  <span className="nav-action-label">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} />
                </button>

                {dropdownOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{user.email}</div>
                    </div>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="dropdown-item"
                        onClick={() => setDropdownOpen(false)}
                        style={{ color: '#2563eb', fontWeight: 600 }}
                      >
                        <LayoutDashboard size={16} /> Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User size={16} /> My Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Package size={16} /> My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Heart size={16} /> Wishlist ({wishlistCount})
                    </Link>
                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={handleLogout}
                      style={{ color: '#e11d48' }}
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="nav-action-link">
                <User size={19} />
                <span className="nav-action-label">Sign In</span>
              </Link>
            )}

            <Link to="/wishlist" className="nav-action-link" aria-label="Wishlist">
              <Heart size={20} />
              <span className="nav-action-label">Wishlist</span>
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="nav-action-link" aria-label="Shopping Cart">
              <ShoppingCart size={20} />
              <span className="nav-action-label">Cart</span>
              {itemCount > 0 && <span className="nav-badge">{itemCount}</span>}
            </Link>
          </div>
        </div>

        <div className="mobile-search-bar">
          <SearchBar className="nav-search" />
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              background: '#1e293b',
              padding: '12px 16px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <Link to="/products" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
              All Products
            </Link>
            <Link to="/products?deals=true" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
              Today&apos;s Deals
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
                  My Profile
                </Link>
                <Link to="/orders" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
                  My Orders
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <button type="button" className="nav-action-link" onClick={handleLogout}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="nav-action-link" onClick={() => setMobileMenuOpen(false)}>
                  Create Account
                </Link>
              </>
            )}
          </div>
        )}

        <CategoryNavigation />
      </header>
    </>
  );
};

export default Navbar;
