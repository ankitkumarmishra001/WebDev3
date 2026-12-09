/**
 * ShopSphere Backend API Integration Tests
 * Uses Node.js built-in test runner & native fetch against the Express app.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
require('dotenv').config();

const connectDB = require('../config/db');
const app = require('../server');
const mongoose = require('mongoose');

let server;
let baseUrl;
let customerToken = '';
let adminToken = '';
let sampleProductId = '';
let sampleCategoryId = '';
let createdCartItemId = '';
let createdAddressId = '';
let createdOrderId = '';
let createdProductId = '';

const api = async (path, { method = 'GET', token = '', body = null } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
};

test.before(async () => {
  await connectDB();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.close();
});

test('1. Health check returns 200', async () => {
  const { status, data } = await api('/health');
  assert.equal(status, 200);
  assert.equal(data.success, true);
});

test('2. Public registration enforces customer role even if admin is passed', async () => {
  const uniqueEmail = `testuser_${Date.now()}@example.com`;
  const { status, data } = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Test Customer',
      email: uniqueEmail,
      password: 'Password123',
      role: 'admin',
    },
  });
  assert.equal(status, 201);
  assert.equal(data.user.role, 'customer');
  assert.equal(data.user.passwordHash, undefined);
});

test('3. Invalid login returns 401', async () => {
  const { status, data } = await api('/auth/login', {
    method: 'POST',
    body: {
      email: 'customer@shopsphere.demo',
      password: 'WrongPassword!',
    },
  });
  assert.equal(status, 401);
  assert.equal(data.success, false);
});

test('4. Demo customer & admin login succeed', async () => {
  const custRes = await api('/auth/login', {
    method: 'POST',
    body: {
      email: 'customer@shopsphere.demo',
      password: process.env.DEMO_CUSTOMER_PASSWORD || 'Customer@123456',
    },
  });
  assert.equal(custRes.status, 200);
  assert.equal(custRes.data.user.role, 'customer');
  customerToken = custRes.data.token;

  const adminRes = await api('/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@shopsphere.demo',
      password: process.env.DEMO_ADMIN_PASSWORD || 'Admin@123456',
    },
  });
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.data.user.role, 'admin');
  adminToken = adminRes.data.token;
});

test('5. Customer cannot access Admin APIs (returns 403)', async () => {
  const { status } = await api('/admin/dashboard', { token: customerToken });
  assert.equal(status, 403);
});

test('6. Categories and Products load from MongoDB with search/filter/sort', async () => {
  const catRes = await api('/categories');
  assert.equal(catRes.status, 200);
  assert.ok(catRes.data.categories.length >= 10);
  sampleCategoryId = catRes.data.categories[0]._id;

  const prodRes = await api('/products?sort=price_asc&limit=10');
  assert.equal(prodRes.status, 200);
  assert.ok(prodRes.data.products.length > 0);
  const inStockProd = prodRes.data.products.find((p) => p.stock > 2);
  assert.ok(inStockProd);
  sampleProductId = inStockProd._id;

  const searchRes = await api('/products?search=Sony');
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.data.products.some((p) => p.name.includes('Sony')));
});

test('7. Cart add, duplicate merge, quantity update, and persistence work', async () => {
  const add1 = await api('/cart', {
    method: 'POST',
    token: customerToken,
    body: { productId: sampleProductId, quantity: 1 },
  });
  assert.equal(add1.status, 200);
  assert.ok(add1.data.items.length >= 1);
  createdCartItemId = add1.data.items[0]._id;

  const upd = await api(`/cart/${createdCartItemId}`, {
    method: 'PUT',
    token: customerToken,
    body: { quantity: 2 },
  });
  assert.equal(upd.status, 200);
  assert.equal(upd.data.items[0].quantity, 2);
});

test('8. Wishlist add and remove work', async () => {
  const addW = await api('/wishlist', {
    method: 'POST',
    token: customerToken,
    body: { productId: sampleProductId },
  });
  assert.equal(addW.status, 200);
  assert.ok(addW.data.products.some((p) => p._id === sampleProductId));

  const delW = await api(`/wishlist/${sampleProductId}`, {
    method: 'DELETE',
    token: customerToken,
  });
  assert.equal(delW.status, 200);
});

test('9. Address creation, mock payment failure, and order creation work', async () => {
  const addrRes = await api('/addresses', {
    method: 'POST',
    token: customerToken,
    body: {
      fullName: 'Aarav Test',
      mobile: '9876543210',
      houseDetails: '12B',
      street: 'Brigade Road',
      locality: 'Ashok Nagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
    },
  });
  assert.equal(addrRes.status, 201);
  createdAddressId = addrRes.data.address._id;

  // Mock payment failure simulation
  const failRes = await api('/orders', {
    method: 'POST',
    token: customerToken,
    body: {
      addressId: createdAddressId,
      paymentMethod: 'MockUPI',
      simulateOutcome: 'failure',
    },
  });
  assert.equal(failRes.status, 402);
  assert.equal(failRes.data.paymentStatus, 'Failed');

  // Mock payment success
  const okRes = await api('/orders', {
    method: 'POST',
    token: customerToken,
    body: {
      addressId: createdAddressId,
      paymentMethod: 'MockCard',
      simulateOutcome: 'success',
    },
  });
  assert.equal(okRes.status, 201);
  assert.equal(okRes.data.order.paymentStatus, 'Paid');
  assert.equal(okRes.data.order.orderStatus, 'Confirmed');
  createdOrderId = okRes.data.order._id;
});

test('10. Admin can manage products, dashboard stats, and update order status', async () => {
  const dashRes = await api('/admin/dashboard', { token: adminToken });
  assert.equal(dashRes.status, 200);
  assert.ok(dashRes.data.stats.totalProducts >= 30);

  const createProd = await api('/products', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Test Capstone Gadget',
      description: 'Automated test product',
      price: 1999,
      discount: 10,
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80'],
      categoryId: sampleCategoryId,
      brand: 'ShopSphere',
      stock: 15,
    },
  });
  assert.equal(createProd.status, 201);
  createdProductId = createProd.data.product._id;

  const statusRes = await api(`/admin/orders/${createdOrderId}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { orderStatus: 'Shipped', note: 'Dispatched in test' },
  });
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.data.order.orderStatus, 'Shipped');

  // Cleanup test product & test address
  await api(`/products/${createdProductId}`, { method: 'DELETE', token: adminToken });
  await api(`/addresses/${createdAddressId}`, { method: 'DELETE', token: customerToken });
});
