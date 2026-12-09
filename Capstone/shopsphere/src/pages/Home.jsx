import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MailCheck } from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import ProductGrid from '../components/ProductGrid';
import { categoryService, productService, newsletterService, getApiErrorMessage } from '../services/api';
import { getRecentlyViewed, resolveImageUrl } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

const Home = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [deals, setDeals] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    setRecentlyViewed(getRecentlyViewed());

    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [catRes, featRes, popRes, dealRes, recRes] = await Promise.all([
          categoryService.getAll(),
          productService.getAll({ featured: 'true', limit: 4 }),
          productService.getAll({ sort: 'popular', limit: 4 }),
          productService.getAll({ deals: 'true', sort: 'discount', limit: 4 }),
          productService.getAll({ sort: 'rating', limit: 4 }),
        ]);

        setCategories(catRes.categories || []);
        setTrending(featRes.products || []);
        setBestSellers(popRes.products || []);
        setDeals(dealRes.products || []);
        setRecommended(recRes.products || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || newsletterSubmitting) return;
    setNewsletterSubmitting(true);
    try {
      const result = await newsletterService.subscribe(newsletterEmail);
      showToast(result.message || 'Subscription successful.', 'success');
      setNewsletterEmail('');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Unable to subscribe right now.'), 'error');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  return (
    <div className="container">
      <HeroBanner />

      {/* Shop by Category */}
      <section className="page-section">
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <Link to="/products" className="section-link">
            Browse All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.slice(0, 10).map((cat) => (
            <Link key={cat._id} to={`/category/${cat.slug}`} className="category-card">
              <img src={resolveImageUrl(cat.image)} alt={cat.name} loading="lazy" />
              <div className="category-card-body">
                <h3>{cat.name}</h3>
                <span>{cat.productCount || 0} products</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="page-section">
        <div className="section-header">
          <h2 className="section-title">Trending Products</h2>
          <Link to="/products?featured=true" className="section-link">
            View More <ArrowRight size={16} />
          </Link>
        </div>
        <ProductGrid products={trending} loading={loading} skeletonCount={4} />
      </section>

      {/* Promotional Offer Banners */}
      <section className="page-section">
        <div className="promo-strip">
          <div className="promo-card promo-card-blue">
            <div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>
                Tech Upgrade Event
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '6px 0 8px' }}>
                Smartphones &amp; Laptops
              </h3>
              <p style={{ fontSize: '0.92rem', opacity: 0.9 }}>
                Save up to 22% on flagship 5G phones, M3 MacBooks, and 4K monitors.
              </p>
            </div>
            <div style={{ marginTop: '16px' }}>
              <Link to="/category/electronics" className="btn btn-amber btn-sm">
                Shop Electronics
              </Link>
            </div>
          </div>

          <div className="promo-card promo-card-amber">
            <div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>
                Wardrobe Refresh
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '6px 0 8px' }}>
                Fashion &amp; Footwear
              </h3>
              <p style={{ fontSize: '0.92rem', opacity: 0.9 }}>
                Minimum 20% off on Nike, Levi&apos;s, Zara, and everyday essentials.
              </p>
            </div>
            <div style={{ marginTop: '16px' }}>
              <Link to="/category/fashion" className="btn btn-navy btn-sm">
                Explore Fashion
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Deals */}
      <section className="page-section">
        <div className="section-header">
          <h2 className="section-title">Today&apos;s Deals</h2>
          <Link to="/products?deals=true" className="section-link">
            See All Deals <ArrowRight size={16} />
          </Link>
        </div>
        <ProductGrid products={deals} loading={loading} skeletonCount={4} />
      </section>

      {/* Best-Selling Products */}
      <section className="page-section">
        <div className="section-header">
          <h2 className="section-title">Best-Selling Products</h2>
          <Link to="/products?sort=popular" className="section-link">
            Top Sellers <ArrowRight size={16} />
          </Link>
        </div>
        <ProductGrid products={bestSellers} loading={loading} skeletonCount={4} />
      </section>

      {/* Recommended Products */}
      <section className="page-section">
        <div className="section-header">
          <h2 className="section-title">Recommended for You</h2>
          <Link to="/products?sort=rating" className="section-link">
            Highest Rated <ArrowRight size={16} />
          </Link>
        </div>
        <ProductGrid products={recommended} loading={loading} skeletonCount={4} />
      </section>

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="page-section">
          <div className="section-header">
            <h2 className="section-title">Recently Viewed Products</h2>
          </div>
          <ProductGrid products={recentlyViewed.slice(0, 4)} />
        </section>
      )}

      {/* Newsletter Section */}
      <section className="page-section">
        <div className="newsletter-section">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>
              <MailCheck size={16} /> EXCLUSIVE OFFERS
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '6px' }}>
              Subscribe to the ShopSphere Newsletter
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
              Get early access to flash deals, new arrivals, and seasonal discounts.
            </p>
          </div>
          <form className="newsletter-form" onSubmit={handleNewsletter}>
            <input
              type="email"
              required
              placeholder="Enter your email address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-amber" disabled={newsletterSubmitting}>
              {newsletterSubmitting ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Home;
