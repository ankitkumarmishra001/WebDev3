import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, CreditCard } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ marginBottom: '12px' }}>
              <span className="brand-logo-badge">
                <ShoppingBag size={18} />
              </span>
              <span>
                Shop<em>Sphere</em>
              </span>
            </Link>
            <p style={{ fontSize: '0.86rem', maxWidth: '300px', lineHeight: 1.6 }}>
              ShopSphere is a full-stack MERN e-commerce platform built for fast discovery,
              reliable cart persistence, and seamless order tracking.
            </p>
            <div style={{ display: 'flex', gap: '14px', marginTop: '16px', color: '#cbd5e1' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem' }}>
                <ShieldCheck size={15} color="#fbbf24" /> Secure Auth
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem' }}>
                <Truck size={15} color="#fbbf24" /> Fast Delivery
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem' }}>
                <CreditCard size={15} color="#fbbf24" /> Mock Pay Demo
              </span>
            </div>
          </div>

          <div>
            <h4>Shop Categories</h4>
            <ul>
              <li><Link to="/category/electronics">Electronics</Link></li>
              <li><Link to="/category/mobiles-and-smartphones">Mobiles &amp; Smartphones</Link></li>
              <li><Link to="/category/laptops-and-computers">Laptops &amp; Computers</Link></li>
              <li><Link to="/category/fashion">Fashion</Link></li>
              <li><Link to="/category/home-and-kitchen">Home &amp; Kitchen</Link></li>
            </ul>
          </div>

          <div>
            <h4>Customer Account</h4>
            <ul>
              <li><Link to="/profile">My Profile</Link></li>
              <li><Link to="/orders">Track My Orders</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/products?deals=true">Today&apos;s Deals</Link></li>
            </ul>
          </div>

          <div>
            <h4>Support &amp; Info</h4>
            <ul>
              <li><Link to="/products">Browse All Products</Link></li>
              <li><Link to="/login">Customer Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><span>Academic Capstone Project (MERN)</span></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            paddingTop: '20px',
            fontSize: '0.82rem',
          }}
        >
          <span>© {new Date().getFullYear()} ShopSphere E-Commerce Platform. All rights reserved.</span>
          <span>Built with MongoDB, Express.js, React &amp; Node.js</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
