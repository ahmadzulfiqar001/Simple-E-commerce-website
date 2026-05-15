# 🛍️ ShopFlow — MERN E-Commerce Order Processing System

A full-stack, production-ready e-commerce platform built with the **MERN stack** (MongoDB, Express.js, React, Node.js). Features JWT authentication, a complete shopping flow, wishlist, order tracking, payment processing, and a rich admin dashboard with real-time analytics.

> **Prices displayed in Pakistani Rupee (PKR)** at a fixed rate of 1 USD = ₨278.

---

## ✨ Features

### 🛒 Customer
- Browse 20+ products across 5 categories with live search, filtering & sorting
- Product detail modal with image, reviews, and quantity selector
- Add to cart / wishlist (persistent per user)
- Full checkout flow: shipping address → payment method → order confirmation
- Order history with visual status stepper (Pending → Processing → Shipped → Delivered)
- Dark / Light theme toggle

### 🔐 Authentication
- JWT-based login & registration
- Role-based access control (`admin` / `customer`)
- Token auto-refresh via Axios interceptor

### 🛠️ Admin Dashboard
- Revenue & order KPI cards
- Monthly revenue line chart (Recharts)
- Top-5 products bar chart (Recharts)
- Full product CRUD table (add / edit / delete with image preview)
- Order management table with inline status updates
- MongoDB aggregation-powered sales & customer reports

---

## 🧱 Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS v3, Framer Motion, Recharts, Lucide React, React Hot Toast, Axios |
| **Backend** | Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator, uuid, cors, dotenv, nodemon |
| **Database** | MongoDB (local or Atlas) |

---

## 📁 Project Structure

```
ecommerce-app/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # authController, productController, cartController,
│   │                       # orderController, paymentController, reportController,
│   │                       # wishlistController
│   ├── middleware/auth.js  # protect + adminOnly
│   ├── models/             # User, Product, Order, Payment
│   ├── routes/             # auth, products, cart, wishlist, orders, payments, reports
│   ├── seed.js             # DB seeder (20 products, 4 users, 8 orders, 5 payments)
│   ├── server.js
│   ├── .env.example        # ← copy to .env and fill in values
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js         # Axios instance with JWT interceptor
    │   ├── context/             # AuthContext, CartContext, ThemeContext
    │   ├── components/          # Navbar, ProductCard, ProductModal, CartDrawer,
    │   │                        # OrderCard, AdminSidebar, StatCard, StarRating,
    │   │                        # FilterBar, Toast, Skeleton
    │   ├── pages/               # Home, Login, Register, Wishlist, Orders, Checkout
    │   │   └── admin/           # Dashboard, Products, Orders
    │   ├── utils/currency.js    # PKR formatter (1 USD = ₨278)
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) URI

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/shopflow.git
cd shopflow/ecommerce-app
```

### 2. Set up the Backend

```bash
cd backend
npm install

# Copy environment template and fill in your values
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

```bash
# Seed the database (20 products, 4 users, 8 orders, 5 payments)
node seed.js

# Start the dev server
npm run dev
```

Backend runs at **http://localhost:5000**

### 3. Set up the Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## 👤 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shop.com | admin123 |
| Customer | alice@shop.com | pass123 |
| Customer | bob@shop.com | pass123 |
| Customer | carol@shop.com | pass123 |

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login & receive JWT |
| GET | `/api/auth/me` | Auth | Get current user |

### Products
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | Public | List with `?category=&minPrice=&maxPrice=&search=&sort=&featured=` |
| GET | `/api/products/:id` | Public | Single product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/products/:id/review` | Auth | Submit rating & review |

### Cart
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/cart` | Auth | Get cart (populated) |
| POST | `/api/cart/add` | Auth | Add item `{ productId, quantity }` |
| PUT | `/api/cart/update` | Auth | Update quantity `{ productId, quantity }` |
| DELETE | `/api/cart/remove/:id` | Auth | Remove item |
| DELETE | `/api/cart/clear` | Auth | Clear cart |

### Wishlist
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/wishlist` | Auth | Get wishlist |
| POST | `/api/wishlist/toggle` | Auth | Add or remove `{ productId }` |

### Orders
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/orders` | Auth | Place order from cart, deducts stock |
| GET | `/api/orders` | Admin | All orders |
| GET | `/api/orders/my` | Auth | My orders |
| GET | `/api/orders/:id` | Auth | Single order |
| PUT | `/api/orders/:id/status` | Admin | Update status |

### Payments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/payments` | Auth | Create payment `{ orderId, method }` |
| GET | `/api/payments/:id` | Auth | Get payment |
| PUT | `/api/payments/:id/status` | Admin | Update status; `completed` auto-marks order as paid |

### Reports (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/sales` | Total revenue, orders, avg value, monthly breakdown |
| GET | `/api/reports/top-products` | Top 10 by quantity sold |
| GET | `/api/reports/customers` | Top 10 customers by spend |

All responses follow: `{ success: true/false, data, message }`

---

## 💱 Currency

Prices are stored in **USD** in the database and displayed in **PKR** on the frontend.

To change the exchange rate, edit one line in `frontend/src/utils/currency.js`:
```js
export const USD_TO_PKR = 278; // ← change this
```

---

## 📜 License

MIT — free to use for educational and commercial projects.
