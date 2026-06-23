export interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'User';
}

export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface ProductImage {
  id: number;
  imageUrl: string;
  productId: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  productImages: ProductImage[];
}

export interface CartItem {
  id: number;
  cartId: number;
  productId: number;
  product: Product;
  quantity: number;
}

export interface Cart {
  id: number;
  userId: number;
  createdAt: string;
  cartItems: CartItem[];
}

export interface OrderItem {
  id: number;
  quantity: number;
  priceAtPurchase: number;
  orderId: number;
  productId: number;
  product: Product;
}

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: number;
  orderDate: string;
  status: OrderStatus;
  totalAmount: number;
  userId: number;
  userName?: string;
  userEmail?: string;
  items: OrderItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}
