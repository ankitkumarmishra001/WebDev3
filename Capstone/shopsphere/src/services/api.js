import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/auth/change-password', payload).then((r) => r.data),
};

export const categoryService = {
  getAll: () => api.get('/categories').then((r) => r.data),
  getById: (id) => api.get(`/categories/${id}`).then((r) => r.data),
  create: (payload) => api.post('/categories', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/categories/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
};

export const productService = {
  getAll: (params) => api.get('/products', { params }).then((r) => r.data),
  getById: (id) => api.get(`/products/${id}`).then((r) => r.data),
  create: (payload) => api.post('/products', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/products/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
  addReview: (id, payload) => api.post(`/products/${id}/reviews`, payload).then((r) => r.data),
};

export const cartService = {
  get: () => api.get('/cart').then((r) => r.data),
  add: (payload) => api.post('/cart', payload).then((r) => r.data),
  updateItem: (itemId, quantity) => api.put(`/cart/${itemId}`, { quantity }).then((r) => r.data),
  removeItem: (itemId) => api.delete(`/cart/${itemId}`).then((r) => r.data),
  clear: () => api.delete('/cart').then((r) => r.data),
};

export const wishlistService = {
  get: () => api.get('/wishlist').then((r) => r.data),
  add: (productId) => api.post('/wishlist', { productId }).then((r) => r.data),
  remove: (productId) => api.delete(`/wishlist/${productId}`).then((r) => r.data),
};

export const addressService = {
  getAll: () => api.get('/addresses').then((r) => r.data),
  create: (payload) => api.post('/addresses', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/addresses/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/addresses/${id}`).then((r) => r.data),
};

export const orderService = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  getMyOrders: () => api.get('/orders/my-orders').then((r) => r.data),
  getById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  cancel: (id) => api.patch(`/orders/${id}/cancel`).then((r) => r.data),
};

export const newsletterService = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }).then((r) => r.data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getOrders: (params) => api.get('/admin/orders', { params }).then((r) => r.data),
  updateOrderStatus: (id, payload) =>
    api.patch(`/admin/orders/${id}/status`, payload).then((r) => r.data),
  getCustomers: (params) => api.get('/admin/customers', { params }).then((r) => r.data),
  getProducts: (params) => api.get('/admin/products', { params }).then((r) => r.data),
  getCategories: () => api.get('/admin/categories').then((r) => r.data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
};

export default api;
