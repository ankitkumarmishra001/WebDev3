import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService, getApiErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const data = await wishlistService.get();
      setProducts(data.products || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = (productId) => products.some((p) => p._id === productId);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      return;
    }
    try {
      if (isInWishlist(productId)) {
        const data = await wishlistService.remove(productId);
        setProducts(data.products || []);
        showToast('Removed from wishlist.', 'info');
      } else {
        const data = await wishlistService.add(productId);
        setProducts(data.products || []);
        showToast('Saved to wishlist!', 'success');
      }
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        products,
        count: products.length,
        loading,
        isInWishlist,
        toggleWishlist,
        fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
