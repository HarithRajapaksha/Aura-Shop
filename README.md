# AuraShop E-Commerce Web API Backend

A robust, secure, and feature-rich e-commerce backend built with **ASP.NET Core 10.0**, **Entity Framework Core**, and **SQLite**. It supports JWT-based user authentication, role-based authorization (Admin & Customer), shopping cart synchronization, order placement, stock management, and Cloudinary-integrated image upload services.

---

## 🛠️ Technology Stack

* **Runtime & Framework**: .NET 10.0 / ASP.NET Core Web API
* **Database & ORM**: SQLite Database + Entity Framework Core (Code-First)
* **Security & Auth**: JWT (JSON Web Tokens) Bearer Authentication + BCrypt.Net for password hashing
* **Cloud Storage**: Cloudinary (for product image uploads and hosting)
* **Serializer**: System.Text.Json (configured with cycle ignoring to support deep model hierarchies)

---

## 📂 Project Architecture & Components

The application follows a clean MVC/Controller-based API architecture:
* **Models (`/Model`)**: Database entities defining the schema (User, Product, ProductImage, Category, Cart, CartItem, Order, OrderItems).
* **Data Context (`/Data`)**: `AppDbContext` handles entity mappings, and `DbInitializer` handles database migrations and seeds initial admin/customer accounts and product catalogs on startup.
* **DTOs (`/DTO`)**: Data Transfer Objects to handle clean API payloads (Cart DTOs, Login/Registration DTOs, Product DTOs).
* **Services (`/Services`)**: Helper services like `PhotoService` for Cloudinary file uploads.
* **Controllers (`/Controller`)**: HTTP endpoints mapping business logic to client requests.

---

## 🔒 Default Test Accounts (Auto-Seeded)

The system automatically seeds the following testing credentials on initial startup:
* **Administrator**: `admin@ecommerce.com` / `Admin123!`
* **Customer**: `customer@ecommerce.com` / `Customer123!`

---

## 🛣️ API Endpoints

### 🔑 Authentication (`api/User`)
* `POST /api/User/register` - Registers a new customer account (`UserRole.User`).
* `POST /api/User/register-admin` - Registers a new administrator (requires Admin role authentication).
* `POST /api/User/login` - Authenticates user and returns a JWT token.

### 📦 Product Catalog (`api/Product`)
* `GET /api/Product` - Retrieves products list (supports optional `categoryId` and `search` query parameters).
* `GET /api/Product/{id}` - Retrieves details for a specific product.
* `POST /api/Product/add-product` - Creates a new product card (Admin only).
* `PATCH /api/Product/update-products/{id}` - Updates a product's details and image list (Admin only).
* `DELETE /api/Product/delete-product/{id}` - Deletes a product (Admin only).

### 🏷️ Categories (`api/Category`)
* `GET /api/Category` - Retrieves all product categories.
* `POST /api/Category/add-category` - Adds a new category (Admin only).
* `DELETE /api/Category/delete-category/{id}` - Deletes a category (Admin only).

### 🛒 Shopping Cart (`api/Cart`)
* `GET /api/Cart` - Retrieves the active user's cart (JWT required).
* `POST /api/Cart/add` - Adds a product to the cart (JWT required).
* `PUT /api/Cart/update-item/{productId}` - Updates item quantity in cart (JWT required).
* `DELETE /api/Cart/remove-item/{productId}` - Removes an item from the cart (JWT required).
* `DELETE /api/Cart/clear` - Clears the active cart (JWT required).

### 🧾 Orders Management (`api/Order`)
* `POST /api/Order/checkout` - Places an order from the user's active cart items. Subtracts stock levels (JWT required).
* `GET /api/Order/my-orders` - Retrieves the order history for the logged-in customer (JWT required).
* `GET /api/Order` - Lists all customer orders in the system (Admin only).
* `PATCH /api/Order/{id}/status` - Updates an order's fulfillment status (Admin only).

### 🖼️ Cloudinary Images (`api/Images`)
* `POST /api/Images/upload` - Uploads a local image file to Cloudinary and returns its URL & Public ID.
* `DELETE /api/Images/delete/{publicId}` - Deletes an image from Cloudinary (Admin only).

---

## 🚀 How to Run the Backend

### 1. Prerequisites
* Install [.NET 10.0 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0)
* Ensure a command line or terminal is available (Powershell/Bash)

### 2. Configure Environment Settings
Open `appsettings.json` and configure your Database Connection String, JWT Options, and Cloudinary Settings:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=ecommerce.db"
  },
  "Jwt": {
    "Key": "YOUR_SUPER_SECRET_JWT_KEY_MIN_32_CHARS",
    "Issuer": "http://localhost:5074",
    "Audience": "http://localhost:3000"
  },
  "CloudinarySettings": {
    "CloudName": "your-cloud-name",
    "ApiKey": "your-api-key",
    "ApiSecret": "your-api-secret"
  }
}
```

### 3. Restore and Build
Run the following commands in the directory containing `ECommerceApI.csproj`:
```bash
# Restore package dependencies
dotnet restore

# Build the project
dotnet build
```

### 4. Database Migrations
Migrations will apply automatically on startup. If you want to update the schema manually:
```bash
# Install dotnet-ef if not already installed
dotnet tool install --global dotnet-ef

# Apply database updates
dotnet ef database update
```

### 5. Run the Server
Launch the server using the local HTTP profile (defaulting to port `5074`):
```bash
dotnet run --launch-profile http
```
For automatic compilation on code change, use:
```bash
dotnet watch run --launch-profile http
```
The server will start listening at `http://localhost:5074`.
