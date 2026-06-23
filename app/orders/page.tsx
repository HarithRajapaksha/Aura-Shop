'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { Order } from '../../lib/types';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ClipboardList, Loader2, ArrowRight, Package, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function MyOrdersPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadOrders() {
      if (!user) {
        router.push('/login');
        return;
      }
      try {
        const res = await api.getMyOrders();
        if (res.success) {
          setOrders(res.data);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to retrieve orders.');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, [user]);

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        <div className="flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-purple-600" />
          <h1 className="text-3xl font-extrabold tracking-tight">Order History</h1>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
            <p className="text-zinc-500">Loading your purchase history...</p>
          </div>
        ) : errorMsg ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-center font-medium">
            {errorMsg}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => {
              const orderDateStr = new Date(order.orderDate).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              });

              // Status colors mapping
              const statusColors = {
                Pending: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900/50',
                Shipped: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-900/50',
                Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-900/50',
                Cancelled: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-900/50'
              };

              const currentBadge = statusColors[order.status] || 'bg-zinc-100 text-zinc-800 border-zinc-200';

              return (
                <div
                  key={order.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all"
                >
                  {/* Order Header Summary */}
                  <div className="px-6 py-5 bg-zinc-50/50 dark:bg-zinc-950/20 border-b border-zinc-200/50 dark:border-zinc-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                      <div className="space-y-0.5">
                        <p className="text-zinc-400 text-xs uppercase tracking-wider">Date Placed</p>
                        <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                          <Calendar className="w-4 h-4 text-purple-500" />
                          <span>{orderDateStr}</span>
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-zinc-400 text-xs uppercase tracking-wider">Order ID</p>
                        <p className="text-zinc-700 dark:text-zinc-300">#ORD-{order.id}</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-zinc-400 text-xs uppercase tracking-wider">Total Amount</p>
                        <p className="text-purple-600 dark:text-purple-400">${order.totalAmount.toFixed(2)}</p>
                      </div>
                    </div>

                    <div>
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider ${currentBadge}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Order Items Details */}
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800 px-6">
                    {order.items?.map((item) => {
                      const product = item.product;
                      if (!product) return null;

                      const primaryImage = product.productImages && product.productImages.length > 0
                        ? product.productImages[0].imageUrl
                        : 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60';

                      return (
                        <div key={item.id} className="py-5 flex items-center justify-between gap-4">
                          <div className="flex gap-4 items-center">
                            <div className="aspect-square w-16 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200/10 dark:border-zinc-800">
                              <img src={primaryImage} alt={product.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="space-y-1">
                              <Link href={`/products/${product.id}`} className="text-sm sm:text-base font-bold hover:text-purple-600 dark:hover:text-purple-405 transition-colors line-clamp-1">
                                {product.name}
                              </Link>
                              <p className="text-xs text-zinc-400">Qty: {item.quantity} @ ${item.priceAtPurchase.toFixed(2)}</p>
                            </div>
                          </div>

                          <div className="text-right font-bold text-zinc-800 dark:text-zinc-200 text-sm sm:text-base shrink-0">
                            ${(item.priceAtPurchase * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          // Empty State
          <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-6">
            <Package className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">No orders found</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
              You haven't placed any orders yet. Place your first order by checking out items from your cart!
            </p>
            <Link
              href="/"
              className="mt-6 px-5 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-full transition-colors flex items-center gap-1.5"
            >
              Start Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
