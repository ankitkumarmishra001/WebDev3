import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { categoryService } from '../services/api';

const CategoryNavigation = () => {
  const [categories, setCategories] = useState([]);
  const location = useLocation();

  useEffect(() => {
    categoryService
      .getAll()
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  return (
    <nav className="category-nav-bar" aria-label="Product Categories">
      <div className="container">
        <div className="category-nav-list">
          <Link
            to="/products"
            className={`category-nav-item ${location.pathname === '/products' && !location.search ? 'active' : ''}`}
          >
            All Products
          </Link>
          <Link
            to="/products?deals=true"
            className={`category-nav-item ${location.search.includes('deals=true') ? 'active' : ''}`}
            style={{ color: '#fbbf24', fontWeight: 600 }}
          >
            Today&apos;s Deals
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className={`category-nav-item ${
                location.pathname === `/category/${cat.slug}` ? 'active' : ''
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default CategoryNavigation;
