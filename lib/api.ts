import { ApiResponse, LoginResponse, Product, Category, Cart, Order, OrderStatus } from './types';

const API_BASE_URL = 'http://localhost:5074/api';

// Helper to get token
const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('ecommerce_token');
  }
  return null;
};

// Helper to parse error responses
const parseError = async (res: Response, defaultMsg: string): Promise<Error> => {
  try {
    const data = await res.json();
    if (data.message) {
      return new Error(data.message);
    }
    if (data.errors) {
      const messages = Object.entries(data.errors)
        .map(([field, msgs]: any) => `${field}: ${msgs.join(', ')}`);
      if (messages.length > 0) {
        return new Error(messages.join('; '));
      }
    }
    if (data.title) {
      return new Error(data.title);
    }
  } catch {
    // Ignore JSON parsing failures
  }
  return new Error(defaultMsg);
};

// Centralized fetch with Auth
async function fetchWithAuth<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw await parseError(response, `Request failed with status ${response.status}`);
  }

  // Handle DELETE or 204 No Content returning empty body sometimes
  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth API
  async login(dto: any): Promise<LoginResponse> {
    const res = await fetch(`${API_BASE_URL}/User/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    });
    if (!res.ok) {
      throw await parseError(res, 'Login failed');
    }
    return res.json() as Promise<LoginResponse>;
  },

  async register(dto: any): Promise<ApiResponse<any>> {
    const res = await fetch(`${API_BASE_URL}/User/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    });
    if (!res.ok) {
      throw await parseError(res, 'Registration failed');
    }
    return res.json() as Promise<ApiResponse<any>>;
  },

  // Products API
  async getProducts(categoryId?: number, search?: string): Promise<ApiResponse<Product[]>> {
    const params = new URLSearchParams();
    if (categoryId) params.append('categoryId', categoryId.toString());
    if (search) params.append('search', search);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return fetchWithAuth<ApiResponse<Product[]>>(`Product${query}`);
  },

  async getProduct(id: number): Promise<ApiResponse<Product>> {
    return fetchWithAuth<ApiResponse<Product>>(`Product/${id}`);
  },

  async addProduct(product: any): Promise<ApiResponse<Product>> {
    return fetchWithAuth<ApiResponse<Product>>('Product/add-product', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  async updateProduct(id: number, product: any): Promise<ApiResponse<Product>> {
    return fetchWithAuth<ApiResponse<Product>>(`Product/update-products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(product),
    });
  },

  async deleteProduct(id: number): Promise<ApiResponse<any>> {
    return fetchWithAuth<ApiResponse<any>>(`Product/delete-product/${id}`, {
      method: 'DELETE',
    });
  },

  // Categories API
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return fetchWithAuth<ApiResponse<Category[]>>('Category');
  },

  async addCategory(category: any): Promise<ApiResponse<Category>> {
    return fetchWithAuth<ApiResponse<Category>>('Category/add-category', {
      method: 'POST',
      body: JSON.stringify(category),
    });
  },

  async deleteCategory(id: number): Promise<ApiResponse<any>> {
    return fetchWithAuth<ApiResponse<any>>(`Category/delete-category/${id}`, {
      method: 'DELETE',
    });
  },

  // Cart API
  async getCart(): Promise<ApiResponse<Cart>> {
    return fetchWithAuth<ApiResponse<Cart>>('Cart');
  },

  async addToCart(productId: number, quantity: number): Promise<ApiResponse<Cart>> {
    return fetchWithAuth<ApiResponse<Cart>>('Cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  },

  async updateCartItem(productId: number, quantity: number): Promise<ApiResponse<Cart>> {
    return fetchWithAuth<ApiResponse<Cart>>(`Cart/update-item/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  },

  async removeFromCart(productId: number): Promise<ApiResponse<Cart>> {
    return fetchWithAuth<ApiResponse<Cart>>(`Cart/remove-item/${productId}`, {
      method: 'DELETE',
    });
  },

  async clearCart(): Promise<ApiResponse<any>> {
    return fetchWithAuth<ApiResponse<any>>('Cart/clear', {
      method: 'DELETE',
    });
  },

  // Orders API
  async checkout(): Promise<ApiResponse<Order>> {
    return fetchWithAuth<ApiResponse<Order>>('Order/checkout', {
      method: 'POST',
    });
  },

  async getMyOrders(): Promise<ApiResponse<Order[]>> {
    return fetchWithAuth<ApiResponse<Order[]>>('Order/my-orders');
  },

  async getAllOrders(): Promise<ApiResponse<Order[]>> {
    return fetchWithAuth<ApiResponse<Order[]>>('Order');
  },

  async updateOrderStatus(id: number, status: OrderStatus): Promise<ApiResponse<Order>> {
    return fetchWithAuth<ApiResponse<Order>>(`Order/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(status),
    });
  },

  // Images API
  async uploadImage(file: File): Promise<{ success: boolean; url: string; publicId: string; message: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return fetchWithAuth<{ success: boolean; url: string; publicId: string; message: string }>('Images/upload', {
      method: 'POST',
      body: formData,
    });
  },

  async deleteImage(publicId: string): Promise<ApiResponse<any>> {
    return fetchWithAuth<ApiResponse<any>>(`Images/delete/${publicId}`, {
      method: 'DELETE',
    });
  }
};
