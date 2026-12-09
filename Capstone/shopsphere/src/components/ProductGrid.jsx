import { PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';

const ProductGrid = ({
  products = [],
  loading = false,
  skeletonCount = 8,
  emptyTitle = 'No products found',
  emptySubtitle = 'Try adjusting your search or filter criteria.',
}) => {
  if (loading) {
    return (
      <div className="product-grid">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <div key={idx} className="product-card" style={{ padding: '12px', gap: '10px' }}>
            <div className="skeleton" style={{ height: '170px', width: '100%' }} />
            <div className="skeleton" style={{ height: '14px', width: '40%' }} />
            <div className="skeleton" style={{ height: '18px', width: '90%' }} />
            <div className="skeleton" style={{ height: '18px', width: '60%' }} />
            <div className="skeleton" style={{ height: '34px', width: '100%', marginTop: '8px' }} />
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
        <PackageSearch size={44} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
        <h3 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>{emptyTitle}</h3>
        <p style={{ color: '#64748b', fontSize: '0.92rem' }}>{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
