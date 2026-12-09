import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService, getApiErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_TOTALS = {
  subtotal: 0,
  discountedSubtotal: 0,
  discount: 0,
  shipping: 0,
  total: 0,
  freeShippingThreshold: 499,
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [itemCount, setItemCount] = useState(0);
  const [totals, setTotals] = useState(EMPTY_TOTALS);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setItemCount(0);
      setTotals(EMPTY_TOTALS);
      return;
    }
    setLoading(true);
    try {
      const data = await cartService.get();
      setItems(data.items || []);
      setItemCount(data.itemCount || 0);
      setTotals(data.totals || EMPTY_TOTALS);
    } catch {
      // Silent fail on initial load
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const syncState = (data) => {
    setItems(data.items || []);
    setItemCount(data.itemCount || 0);
    setTotals(data.totals || EMPTY_TOTALS);
  };

  const addToCart = async (productId, quantity = 1, selectedVariant = {}) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart.', 'info');
      return false;
    }
    try {
      const data = await cartService.add({ productId, quantity, selectedVariant });
      syncState(data);
      showToast('Added to shopping cart!', 'success');
      return true;
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const data = await cartService.updateItem(itemId, quantity);
      syncState(data);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const data = await cartService.removeItem(itemId);
      syncState(data);
      showToast('Item removed from cart.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const clearCart = async () => {
    try {
      const data = await cartService.clear();
      syncState(data);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totals,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
