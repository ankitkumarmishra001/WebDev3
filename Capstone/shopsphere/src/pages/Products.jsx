import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import ProductGrid from '../components/ProductGrid';
import { productService, categoryService } from '../services/api';

const Products = ({ fixedCategorySlug = '' }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = fixedCategorySlug || searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'newest';
  const deals = searchParams.get('deals') || '';
  const featured = searchParams.get('featured') || '';
  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    categoryService
      .getAll()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getAll({
        search,
        category,
        brand,
        minPrice,
        maxPrice,
        minRating,
        sort,
        deals,
        featured,
        page,
        limit: 12,
      });
      setProducts(data.products || []);
      setBrands(data.brands || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, minPrice, maxPrice, minRating, sort, deals, featured, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const activeCategoryObj = categories.find((c) => c.slug === category || c._id === category);

  return (
    <div className="container page-section">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            {activeCategoryObj
              ? activeCategoryObj.name
              : deals === 'true'
              ? "Today's Top Deals"
              : featured === 'true'
              ? 'Trending Products'
              : search
              ? `Search results for "${search}"`
              : 'All Products'}
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
            Showing {products.length} of {pagination.total} products
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label htmlFor="sort-select" style={{ fontSize: '0.86rem', fontWeight: 600, color: '#475569' }}>
            Sort by:
          </label>
          <select
            id="sort-select"
            className="form-control"
            style={{ width: 'auto', minWidth: '185px' }}
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      <div className="catalog-layout">
        <aside className="filter-sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
              <SlidersHorizontal size={16} /> Filters
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          {!fixedCategorySlug && (
            <div className="filter-group">
              <h4>Category</h4>
              <select
                className="form-control"
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-group">
            <h4>Price Range (₹)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input
                type="number"
                className="form-control"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateParam('minPrice', e.target.value)}
              />
              <input
                type="number"
                className="form-control"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <h4>Brand</h4>
            <select
              className="form-control"
              value={brand}
              onChange={(e) => updateParam('brand', e.target.value)}
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <h4>Customer Rating</h4>
            <select
              className="form-control"
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ &amp; above</option>
              <option value="4">4.0★ &amp; above</option>
              <option value="3">3.0★ &amp; above</option>
            </select>
          </div>
        </aside>

        <div>
          <ProductGrid products={products} loading={loading} />

          {pagination.pages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                marginTop: '28px',
              }}
            >
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, padding: '0 8px' }}>
                Page {page} of {pagination.pages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page >= pagination.pages}
                onClick={() => updateParam('page', String(page + 1))}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
