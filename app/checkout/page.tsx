'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { api } from '../../lib/api';
import { CreditCard, Truck, ClipboardCheck, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  // Form states
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const items = cart?.cartItems || [];

  if (!user) {
    router.push('/login');
    return null;
  }

  if (items.length === 0 && !orderCompleted) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
        <Header />
        <main className="flex-1 max-w-md w-full mx-auto px-4 py-24 text-center space-y-6">
          <ClipboardCheck className="w-16 h-16 text-zinc-400 dark:text-zinc-600 mx-auto" />
          <h2 className="text-2xl font-bold">Checkout is locked</h2>
          <p className="text-zinc-500">Your shopping cart is currently empty. Add products before checking out.</p>
          <Link href="/" className="inline-flex items-center justify-center w-full h-12 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-2xl transition-all shadow-md">
            Go to Shop
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !city || !zipCode || !cardNumber || !cardExpiry || !cardCvv) {
      setErrorMsg('Please complete all form fields.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.checkout();
      if (res.success) {
        setCreatedOrder(res.data);
        setOrderCompleted(true);
        // Clear local cart state
        await clearCart();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to place order. A product might be out of stock.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {orderCompleted ? (
          // Success State
          <div className="max-w-xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-8 text-center space-y-6 shadow-xl animate-in zoom-in-95 duration-250">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-500/25">
              <ShieldCheck className="w-8 h-8" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">Order Placed Successfully!</h2>
              <p className="text-zinc-500 dark:text-zinc-400">
                Thank you for your purchase. We have received your order and are preparing it for shipment.
              </p>
            </div>

            {createdOrder && (
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 bg-zinc-50 dark:bg-zinc-950 text-left text-sm font-semibold space-y-2">
                <div className="flex justify-between text-zinc-500">
                  <span>Order Number</span>
                  <span className="text-zinc-800 dark:text-zinc-200">#ORD-{createdOrder.id}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Total Amount Paid</span>
                  <span className="text-purple-600 dark:text-purple-400">${createdOrder.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Status</span>
                  <span className="text-amber-600 dark:text-amber-400">{createdOrder.status}</span>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/orders" className="w-full h-12 flex items-center justify-center bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-2xl shadow-md transition-all">
                View My Orders
              </Link>
              <Link href="/" className="w-full h-12 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl font-semibold transition-all">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          // Checkout Form
          <div className="space-y-6">
            <Link href="/cart" className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-purple-600 text-sm font-semibold">
              <ArrowLeft className="w-4 h-4" /> Back to Cart
            </Link>

            <h1 className="text-3xl font-extrabold tracking-tight">Checkout</h1>

            <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Form entries */}
              <div className="lg:col-span-2 space-y-6 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 sm:p-8">
                
                {/* Shipping Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2">
                    <Truck className="w-5 h-5 text-purple-600" />
                    <h2 className="text-lg font-bold">Shipping Information</h2>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Full Name</label>
                      <input
                        type="text"
                        required
                        defaultValue={user.name}
                        disabled
                        className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 text-zinc-500 cursor-not-allowed text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Street Address</label>
                      <input
                        type="text"
                        required
                        placeholder="123 Workspace Blvd"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">City</label>
                        <input
                          type="text"
                          required
                          placeholder="San Francisco"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Zip/Postal Code</label>
                        <input
                          type="text"
                          required
                          placeholder="94105"
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Billing Details */}
                <div className="space-y-4 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2">
                    <CreditCard className="w-5 h-5 text-purple-600" />
                    <h2 className="text-lg font-bold">Payment Information (Simulated)</h2>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Card Number</label>
                      <input
                        type="text"
                        required
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Expiration Date</label>
                        <input
                          type="text"
                          required
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">CVV</label>
                        <input
                          type="password"
                          required
                          placeholder="•••"
                          maxLength={3}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Sidebar Summary */}
              <div className="space-y-6">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 space-y-4 shadow-sm">
                  <h2 className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-800 pb-2">Your Order</h2>
                  
                  {/* Cart preview list */}
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-60 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div key={item.id} className="py-3 flex justify-between text-sm gap-2">
                        <span className="text-zinc-500 line-clamp-1">{item.product?.name} <span className="font-bold text-zinc-800 dark:text-zinc-400">x{item.quantity}</span></span>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 shrink-0">
                          ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-2 text-sm font-semibold">
                    <div className="flex justify-between text-zinc-500">
                      <span>Order Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>Delivery Fee</span>
                      <span className="text-emerald-600">FREE</span>
                    </div>
                    <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 flex justify-between text-base font-extrabold">
                      <span>Grand Total</span>
                      <span className="text-purple-600 dark:text-purple-400">${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/10 active:scale-99 transition-all disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Place Order (${cartTotal.toFixed(2)})
                      </>
                    )}
                  </button>

                  {errorMsg && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-xs font-semibold">
                      {errorMsg}
                    </div>
                  )}

                </div>
              </div>

            </form>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
