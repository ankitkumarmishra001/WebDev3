/**
 * Formats a numeric price in Indian Rupees (INR).
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const resolveImageUrl = (url) => {
  if (!url) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return url; // Served via Vite proxy /uploads or same-origin
};

const RECENTLY_VIEWED_KEY = 'shopsphere_recently_viewed';

export const getRecentlyViewed = () => {
  try {
    const raw = sessionStorage.getItem(RECENTLY_VIEWED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const addRecentlyViewed = (product) => {
  if (!product?._id) return;
  try {
    const current = getRecentlyViewed().filter((p) => p._id !== product._id);
    const updated = [
      {
        _id: product._id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        discount: product.discount,
        discountedPrice: product.discountedPrice,
        images: product.images,
        rating: product.rating,
        reviewCount: product.reviewCount,
        stock: product.stock,
      },
      ...current,
    ].slice(0, 6);
    sessionStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
};
