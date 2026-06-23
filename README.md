# AuraShop E-Commerce Client (Frontend)

A modern, fast, and visually stunning e-commerce frontend built using **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, and **TypeScript**. 

AuraShop delivers a premium shopping experience featuring vibrant HSL gradients, glassmorphism, responsive catalogs, slide-out carts, shipping portals, and a comprehensive administration dashboard for managing inventory and orders.

---

## ✨ Key Features

### 👤 Customer Experience
* **Secure Auth Gateway (`/login` & `/register`)**: Session token persistence using `AuthContext`. Restricts registration to standard Customer accounts to protect administrative access.
* **Responsive Product Catalog (`/`)**: Real-time product search, category filter pills, sorting by price, and animated hover grids.
* **Product Detail Gallery (`/products/[id]`)**: Dynamic multi-image gallery with a thumbnail selector, live stock indicators, and quantity adjusters.
* **Interactive Shopping Cart (`/cart`)**: Client-side cart item tracker synced automatically with the backend DB using `CartContext`.
* **Secured Checkout (`/checkout`)**: Mock payment entry card and shipping information forms that automatically create verified orders and deduct stock on successful processing.
* **Order History Logs (`/orders`)**: Interactive status panels displaying past purchases and color-coded status badges (Pending, Shipped, Delivered).

### 🛠️ Administrative Dashboards (`/admin`)
* **Admin Layout & Navigation**: Responsive sidebar navigation with active path markers.
* **Inventory Manager (`/admin/products`)**:
  * Create new items and edit descriptions, prices, categories, and stock numbers.
  * **Multi-Image Cloud Uploader**: Upload multiple files to Cloudinary at once. Reorder or delete preview thumbnails and designate a "Primary" cover photo.
  * Delete products with single-click confirmation.
* **Category Manager (`/admin/categories`)**: Create new department labels dynamically to populate filters.
* **Fulfillment Desk (`/admin/orders`)**: View all customer orders, user emails, dates, order items, and switch order status dropdowns to trigger state updates (e.g. Shipped).
* **Create Administrators (`/admin/admins`)**: Restricted portal allowing logged-in Admins to register new admin users safely.

---

## 📂 Project Structure

```
ecommercfrontend/
├── app/                  # Next.js App Router Pages
│   ├── admin/            # Administrative Protected Pages (Products, Orders, Admins)
│   ├── cart/             # Shopping Cart Summary View
│   ├── checkout/         # Shipping & Mock Payment Portal
│   ├── login/            # Login Portal
│   ├── orders/           # Customer Order History Logs
│   ├── products/         # Product Detailed Dynamic Pages
│   ├── register/         # Customer Registration Page
│   ├── layout.tsx        # Global HTML Wrappers & Context Injectors
│   └── page.tsx          # Store Catalog Landing Page
├── components/           # Reusable UI Elements (Header, Footer, ProductCard)
├── context/              # React Context Providers (AuthContext, CartContext)
├── lib/                  # TypeScript Types & API Fetch Services
│   ├── api.ts            # Centralized API Fetcher (handles JWT injection & endpoints)
│   └── types.ts          # TypeScript shared model definitions
├── public/               # Static assets & public images
├── next.config.ts        # Next.js Config properties
├── tsconfig.json         # TypeScript compiler configurations
└── package.json          # Dependency packages list
```

---

## 🚀 How to Run the Frontend

### 1. Prerequisites
* Install [Node.js (v18.0 or newer)](https://nodejs.org/en)
* Make sure the backend API server is running at `http://localhost:5074`

### 2. Installation
Navigate into the `ecommercfrontend` folder and install package dependencies:
```bash
npm install
```

### 3. Run Development Server
Start the Next.js dev server on your local machine:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser to browse the store.

### 4. Build Production Bundle
To compile a optimized production bundle, execute:
```bash
npm run build
```

---

## 🔗 Connection with Backend API
The frontend is configured to call the API base url at `http://localhost:5074/api` using the custom fetch wrapper (`fetchWithAuth`) in [api.ts](file:///d:/.netProject/MyApp/ecommercfrontend/lib/api.ts). It automatically reads the JWT token from `localStorage` and attaches it as a Bearer authentication header.
