import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const HeroBanner = () => {
  return (
    <section className="hero-banner">
      <div>
        <div className="hero-pill">
          <Sparkles size={14} /> Season Finale Sale • Up to 38% Off
        </div>
        <h1>Smart Shopping, Delivered to Your Doorstep.</h1>
        <p>
          Explore curated electronics, flagship smartphones, fashion essentials, home appliances,
          and bestselling books — backed by instant checkout and real-time order tracking.
        </p>
        <div className="hero-cta-group">
          <Link to="/products" className="btn btn-amber btn-lg">
            Shop All Products <ArrowRight size={18} />
          </Link>
          <Link
            to="/products?deals=true"
            className="btn btn-outline btn-lg"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
          >
            Explore Today&apos;s Deals
          </Link>
        </div>
      </div>

      <div className="hero-visual">
        <img
          src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80"
          alt="Wireless Headphones"
        />
        <img
          src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80"
          alt="Smartphones"
        />
        <img
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80"
          alt="Sneakers"
        />
        <img
          src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80"
          alt="Laptops"
        />
      </div>
    </section>
  );
};

export default HeroBanner;
