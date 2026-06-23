'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Order, OrderStatus } from '../../../lib/types';
import { FileText, Loader2, AlertCircle, Calendar, User, ShoppingBag } from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await api.getAllOrders();
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to retrieve orders list.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: OrderStatus) => {
    setActionLoadingId(orderId);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      // Backend expects the raw enum int or enum string. Let's send the status representation.
      // In UserController login, we see Enum serialization. Let's send the enum values as string or int matching backend config:
      // Status takes int in .NET: Pending=0, Shipped=1, Delivered=2, Cancelled=3.
      // Let's map it:
      const statusMap = {
        Pending: 0,
        Shipped: 1,
        Delivered: 2,
        Cancelled: 3
      };
      
      const res = await api.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setSuccessMsg(`Order #${orderId} status updated to ${newStatus}`);
        loadOrders();
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update order status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight">Orders Administration</h1>
        <p className="text-sm text-zinc-500 mt-1">Review checkouts, manage shipments, and update order statuses.</p>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-500 p-4 rounded-2xl text-sm font-semibold">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Orders List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          <span className="text-zinc-500 text-sm">Retrieving orders...</span>
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map((order) => {
            const orderDateStr = new Date(order.orderDate).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                key={order.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all"
              >
                {/* Header info */}
                <div className="px-6 py-5 bg-zinc-50/50 dark:bg-zinc-950/20 border-b border-zinc-200/50 dark:border-zinc-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                    <div className="space-y-0.5">
                      <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Order ID</p>
                      <p className="text-zinc-800 dark:text-zinc-200">#ORD-{order.id}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Customer</p>
                      <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200">
                        <User className="w-3.5 h-3.5 text-purple-500" />
                        <span>{order.userName || 'Guest'} ({order.userEmail})</span>
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Date & Time</p>
                      <div className="flex items-center gap-1.5 text-zinc-1000 dark:text-zinc-300">
                        <Calendar className="w-3.5 h-3.5 text-purple-505" />
                        <span>{orderDateStr}</span>
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Grand Total</p>
                      <p className="text-purple-600 dark:text-purple-400">${order.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Status Dropdown control */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Status:</span>
                    <div className="relative">
                      {actionLoadingId === order.id ? (
                        <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700">
                          <Loader2 className="w-3.5 h-3.5 text-purple-505 animate-spin" />
                          <span className="text-xs font-semibold">Updating...</span>
                        </div>
                      ) : (
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                          className={`text-xs font-extrabold uppercase tracking-wider border rounded-full px-3 py-1.5 bg-white dark:bg-zinc-950 focus:outline-none cursor-pointer transition-colors ${
                            order.status === 'Pending' ? 'text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-zinc-800' :
                            order.status === 'Shipped' ? 'text-blue-600 border-blue-300 hover:bg-blue-50 dark:hover:bg-zinc-800' :
                            order.status === 'Delivered' ? 'text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-zinc-800' :
                            'text-red-500 border-red-300 hover:bg-red-50 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      )}
                    </div>
                  </div>

                </div>

                {/* List of items inside order */}
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800 px-6 py-2 bg-zinc-50/20 dark:bg-zinc-950/5">
                  {order.items?.map((item) => {
                    const product = item.product;
                    if (!product) return null;

                    const primaryImage = product.productImages && product.productImages.length > 0
                      ? product.productImages[0].imageUrl
                      : 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=100&auto=format&fit=crop&q=60';

                    return (
                      <div key={item.id} className="py-4 flex items-center justify-between text-sm">
                        <div className="flex gap-3 items-center">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/10 dark:border-zinc-800 shrink-0">
                            <img src={primaryImage} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-zinc-800 dark:text-zinc-200 max-w-[300px] truncate">{product.name}</p>
                            <p className="text-xs text-zinc-400">
                              Quantity: {item.quantity} x ${item.priceAtPurchase.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div className="font-bold text-zinc-800 dark:text-zinc-200">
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
        <div className="text-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <FileText className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold">No orders found</h3>
          <p className="text-sm text-zinc-500 mt-1">Orders placed by customers will appear here.</p>
        </div>
      )}

    </div>
  );
}
