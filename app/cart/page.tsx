'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { Trash2, ShoppingBag, ArrowRight, Loader2, Minus, Plus } from 'lucide-react';

export default function CartPage() {
  const { user } = useAuth();
  const { cart, cartTotal, loading, updateQuantity, removeFromCart } = useCart();

  const items = cart?.cartItems || [];

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
        <Header />
        <main className="flex-1 max-w-md w-full mx-auto px-4 py-24 text-center space-y-6">
          <ShoppingBag className="w-16 h-16 text-zinc-400 dark:text-zinc-600 mx-auto" />
          <h2 className="text-2xl font-bold">Your cart is waiting</h2>
          <p className="text-zinc-500">Sign in to add products to your cart and check out.</p>
          <Link href="/login" className="inline-flex items-center justify-center w-full h-12 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-2xl transition-all shadow-md">
            Sign In to Shop
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        <h1 className="text-3xl font-extrabold tracking-tight">Shopping Cart</h1>

        {items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const product = item.product;
                if (!product) return null;

                const primaryImage = product.productImages && product.productImages.length > 0
                  ? product.productImages[0].imageUrl
                  : 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60';

                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl relative overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                  >
                    {/* Product Graphic + Details */}
                    <div className="flex gap-4 items-center">
                      <div className="aspect-square w-20 rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-800 shrink-0 border border-zinc-200/20 dark:border-zinc-800">
                        <img src={primaryImage} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <Link href={`/products/${product.id}`} className="text-base font-bold hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                          {product.name}
                        </Link>
                        <p className="text-xs text-zinc-400 font-medium">UnitPrice: ${product.price.toFixed(2)}</p>
                      </div>
                    </div>

                    {/* Quantity Controls & Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                      
                      {/* Plus/Minus */}
                      <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-full h-9 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
                        <button
                          onClick={() => updateQuantity(product.id, item.quantity - 1)}
                          disabled={loading}
                          className="px-3 hover:bg-zinc-200 dark:hover:bg-zinc-800 h-full font-bold transition-colors disabled:opacity-50"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 font-semibold text-xs w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(product.id, item.quantity + 1)}
                          disabled={loading || item.quantity >= product.stockQuantity}
                          className="px-3 hover:bg-zinc-200 dark:hover:bg-zinc-800 h-full font-bold transition-colors disabled:opacity-50"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Subtotal */}
                      <div className="w-24 text-right">
                        <span className="text-base font-extrabold text-zinc-800 dark:text-zinc-200">
                          ${(product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(product.id)}
                        disabled={loading}
                        className="p-2 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>

                    </div>

                  </div>
                );
              })}
            </div>

            {/* Order Summary Column */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 space-y-6 shadow-sm">
              <h2 className="text-xl font-bold border-b border-zinc-100 dark:border-zinc-800 pb-4">Order Summary</h2>
              
              <div className="space-y-4 text-sm font-semibold">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span className="text-zinc-800 dark:text-zinc-250">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Tax</span>
                  <span className="text-zinc-800 dark:text-zinc-250">$0.00</span>
                </div>
                <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 flex justify-between text-base font-extrabold">
                  <span>Estimated Total</span>
                  <span className="text-purple-600 dark:text-purple-400">${cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full h-12 flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-2xl shadow-lg shadow-purple-500/10 transition-all active:scale-99"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-6">
            <ShoppingBag className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">Your cart is empty</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
              Looks like you haven't added any products to your cart yet. Browse our collections to find items you love!
            </p>
            <Link
              href="/"
              className="mt-6 px-5 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-full transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
