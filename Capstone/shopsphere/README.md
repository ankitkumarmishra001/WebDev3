# ShopSphere — Smart Online Shopping Platform (MERN Stack)

ShopSphere is a full-stack, production-style **MERN E-Commerce Web Application** built for the **B.Tech Full-Stack Web Development Capstone Project (Project 3)**. Inspired by the shopping experiences of Amazon and Flipkart, ShopSphere features original branding, a clean navy-and-white commercial UI, real MongoDB persistence, JWT + HTTP-only cookie authentication, role-based access control, multi-step checkout with a clearly labelled Academic Mock Payment gateway, and a full Admin Analytics & Inventory Dashboard.

---

## Project Objectives

1. Build a genuine **MERN Stack** (MongoDB, Express.js, React.js, Node.js) application with RESTful APIs and zero hardcoded product/cart databases.
2. Implement secure **JWT authentication**, **bcrypt password hashing**, and **role-based authorization** (`customer` vs `admin`).
3. Provide a complete customer shopping journey: discovery, search/filter/sort, product details, persistent cart, wishlist, saved addresses, multi-step checkout, mock payment, and order tracking.
4. Provide a dedicated **Admin Dashboard** for managing products, categories, stock levels, order fulfilment statuses, and sales analytics.

---

## Main Features

### Customer Experience
- **Homepage**: Promotional top bar, sticky navy navbar with live search, category bar, hero banner, Shop by Category, Trending Products, Today's Deals, Best-Sellers, Recommended Products, Recently Viewed Products, promotional banners, and newsletter subscription.
- **Product Catalogue**: Search by name/description/brand, filter by category, price range, brand, and minimum rating; sort by newest, popularity, price (low-to-high / high-to-low), rating, and discount; pagination and out-of-stock indicators.
- **Product Details**: Multi-image thumbnail gallery, discounted price display, colour/size variant chips, stock availability, quantity selector, Add to Cart, Buy Now, Add to Wishlist, specifications table, customer reviews, and related products.
- **Shopping Cart & Wishlist**: Persisted in MongoDB per user; duplicate product+variant items merge automatically; stock-capped quantity stepper; move items from Wishlist to Cart.
- **Multi-Step Checkout & Mock Payment**: Select or add a validated delivery address, review order summary, and pay using **Cash on Delivery (Simulated)**, **Mock UPI**, or **Mock Card** (with simulated Success/Failure outcome testing).
- **Order Tracking & Profile**: View order history, track order status (`Placed` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled`), cancel eligible orders (automatically restores stock), edit profile, change password, and manage saved addresses.

### Admin Dashboard
- **Analytics & Charts**: Total revenue, total orders, total products, total customers, pending orders, delivered orders, low-stock alerts, Monthly Revenue bar chart, Order Status Distribution, and Top-Selling Products.
- **Inventory & Category Management**: Add, edit, and delete products (with image URLs or local image upload via Multer), manage variants, discounts, featured status, and categories.
- **Order Fulfilment**: Search and filter customer orders, inspect full order details, and update fulfilment statuses.
- **Customer Management**: Search and view registered customer accounts from the admin dashboard.
- **Newsletter Subscriptions**: Store subscriber email addresses in MongoDB with duplicate-safe subscriptions.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v7, Axios, Lucide React, CSS3 |
| **Backend** | Node.js, Express.js, Express Validator, Multer |
| **Database** | MongoDB, Mongoose ODM |
| **Security** | JWT (`jsonwebtoken`), `bcryptjs`, HTTP-only Cookies, Helmet, CORS, `express-rate-limit` |

---

## Folder Structure

```text
shopsphere/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, ProductCard, etc.)
│   │   ├── context/            # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── layouts/            # StoreLayout, AdminLayout
│   │   ├── pages/              # Customer & Admin pages
│   │   ├── services/           # Axios API client & service modules
│   │   ├── utils/              # Currency/date formatters & helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express backend
│   ├── config/                 # MongoDB connection (db.js)
│   ├── controllers/            # Route business logic
│   ├── middleware/             # auth, authorize, errorHandler, rateLimiter, validate
│   ├── models/                 # Mongoose schemas (User, Address, Category, Product, Cart, Wishlist, Order)
│   ├── routes/                 # Modular Express routers
│   ├── seed/                   # Database seeder (seed.js)
│   ├── tests/                  # Integration tests (api.test.js)
│   ├── uploads/                # Uploaded product/category images
│   ├── utils/                  # ApiError, generateToken, pricing
│   └── server.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Collections & Relationships

1. **User**: `name`, `email` (unique), `passwordHash`, `role` (`customer` | `admin`), `phone`, `profileImage`
2. **Address**: `userId` (ref `User`), `fullName`, `mobile`, `houseDetails`, `street`, `locality`, `city`, `state`, `postalCode`, `country`, `isDefault`
3. **Category**: `name` (unique), `slug` (unique), `description`, `image`, `status`
4. **Product**: `name`, `description`, `price`, `discount`, `images[]`, `categoryId` (ref `Category`), `brand`, `stock`, `variants[]`, `specifications`, `rating`, `reviewCount`, `soldCount`, `reviews[]`, `status`, `featured`
5. **Cart**: `userId` (unique ref `User`), `items[{ productId (ref Product), quantity, selectedVariant }]`
6. **Wishlist**: `userId` (unique ref `User`), `productIds[ref Product]`
7. **Order**: `userId` (ref `User`), `orderReference` (unique), `addressSnapshot`, `itemsSnapshot[]`, `subtotal`, `discount`, `shipping`, `total`, `paymentMethod`, `paymentStatus`, `paymentTransactionRef`, `orderStatus`, `statusHistory[]`

---

## Important API Endpoints

| Group | Method & Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | Register a new Customer account |
| | `POST /api/auth/login` | Public | Login & receive JWT cookie + token |
| | `POST /api/auth/logout` | Public | Clear auth cookie |
| | `GET /api/auth/me` | Private | Get current user profile |
| | `PUT /api/auth/profile` | Private | Update name / phone |
| | `PUT /api/auth/change-password` | Private | Update password |
| **Products** | `GET /api/products` | Public | Search, filter, sort & paginate products |
| | `GET /api/products/:id` | Public | Product details & related products |
| | `POST /api/products` | Admin | Create a product |
| | `PUT /api/products/:id` | Admin | Update a product |
| | `DELETE /api/products/:id` | Admin | Delete a product |
| | `POST /api/products/:id/reviews` | Private | Submit a product review |
| **Categories** | `GET /api/categories` | Public | List active categories with counts |
| | `POST /api/categories` | Admin | Create a category |
| | `PUT /api/categories/:id` | Admin | Update a category |
| | `DELETE /api/categories/:id` | Admin | Delete a category |
| **Cart** | `GET /api/cart` | Private | Fetch user's MongoDB cart + totals |
| | `POST /api/cart` | Private | Add/merge item in cart |
| | `PUT /api/cart/:itemId` | Private | Update item quantity |
| | `DELETE /api/cart/:itemId` | Private | Remove item from cart |
| **Wishlist** | `GET /api/wishlist` | Private | Get saved wishlist products |
| | `POST /api/wishlist` | Private | Add product to wishlist |
| | `DELETE /api/wishlist/:productId` | Private | Remove product from wishlist |
| **Addresses** | `GET /api/addresses` | Private | List saved addresses |
| | `POST /api/addresses` | Private | Add delivery address |
| | `PUT /api/addresses/:id` | Private | Update delivery address |
| | `DELETE /api/addresses/:id` | Private | Delete delivery address |
| **Orders** | `POST /api/orders` | Private | Create order with stock & price validation |
| | `GET /api/orders/my-orders` | Private | List logged-in customer's orders |
| | `GET /api/orders/:id` | Private | View order details (ownership checked) |
| | `PATCH /api/orders/:id/cancel` | Private | Cancel eligible order & restore stock |
| **Admin** | `GET /api/admin/dashboard` | Admin | Revenue, counts, charts & low-stock alerts |
| | `GET /api/admin/orders` | Admin | Search & filter all customer orders |
| | `PATCH /api/admin/orders/:id/status` | Admin | Update order fulfilment status |
| | `GET /api/admin/customers` | Admin | List registered customers |
| | `GET /api/admin/products` | Admin | List all products (active & inactive) |

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** v18+ (tested on v24.14.0)
- **MongoDB** (Local MongoDB Community Server or MongoDB Atlas URI)

### 2. Environment Variables
Copy `server/.env.example` to `server/.env` and configure:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ALLOW_ADMIN_SEED=true
DEMO_ADMIN_PASSWORD=Admin@123456
DEMO_CUSTOMER_PASSWORD=Customer@123456
```

### 3. Backend Setup & Seed Data
```bash
cd server
npm install
npm run dev
```

**Optional sample data:** The development seeder deletes existing users, products, categories, carts, wishlists, addresses and orders. Never run it against a database containing data you need. To explicitly confirm a disposable local database, add `SEED_CONFIRM=YES_I_UNDERSTAND` to `server/.env`, set `ALLOW_ADMIN_SEED=true` if you want a development admin, and then run `npm run seed`. Remove the confirmation afterward. The seeder is blocked when `NODE_ENV=production`.

Set your own `DEMO_CUSTOMER_PASSWORD` and `DEMO_ADMIN_PASSWORD` in the local environment before seeding. Never use sample passwords on a public deployment.

### 4. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Development Seed Accounts

The optional development seeder creates a sample customer and, only when `ALLOW_ADMIN_SEED=true` in non-production mode, a sample admin. Account passwords must be supplied through `DEMO_CUSTOMER_PASSWORD` and `DEMO_ADMIN_PASSWORD` in your private local `server/.env`. No real credentials are included in this repository. Public registration always creates customer accounts; do not expose admin seeding in production.

---

## Testing

Run the automated backend API integration test suite:
```bash
cd server
npm test
```

Build the frontend production bundle:
```bash
cd client
npm run build
```

---

## Deployment Guide

- **Database**: Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy the connection string into `MONGODB_URI`.
- **Backend (Render / Railway)**: Deploy the `server/` directory, set `NODE_ENV=production`, `ALLOW_ADMIN_SEED=false`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` (your Vercel URL). Start command: `npm start`.
- **Frontend (Vercel)**: Deploy the `client/` directory, set `VITE_API_URL=https://your-backend-url.onrender.com/api`, build command `npm run build`, output directory `dist`.

---

## Screenshots

- *Homepage & Category Navigation* — Clean navy-and-white storefront with hero banner, deals, and product grids.
- *Product Details & Checkout* — Gallery, variants, reviews, multi-step checkout, and Academic Mock Payment flow.
- *Admin Dashboard* — Revenue charts, order status distribution, low-stock alerts, and order management.


## Capstone Project Notes

- Checkout uses an academic mock payment flow; no real money is collected. Make this clear during your evaluation.
- Newsletter subscriptions are stored in the `newslettersubscribers` MongoDB collection.
- Admin customer management is available at `/admin/customers`.
- Authentication uses the HTTP-only cookie. Keep the frontend and backend URLs configured correctly so credentialed requests can send the cookie.
- For local development, Vite proxies `/api` and `/uploads` to `http://localhost:5000`.
- The backend writes product uploads to `server/uploads`; this is suitable for local evaluation. On ephemeral hosting, uploaded files may not persist after redeployments.
- Before production deployment, use HTTPS, a strong unique `JWT_SECRET`, `ALLOW_ADMIN_SEED=false`, and an exact trusted `CLIENT_URL`.

