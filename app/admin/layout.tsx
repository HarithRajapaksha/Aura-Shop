'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { Shield, ShoppingBag, FolderHeart, FileText, ArrowLeft, Loader2, Lock, User as UserIcon } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'Admin') {
        // Not authorized
        setChecking(false);
      } else {
        setChecking(false);
      }
    }
  }, [user, loading]);

  if (loading || checking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
        <p className="text-zinc-500 mt-3 text-sm">Verifying administrator credentials...</p>
      </div>
    );
  }

  if (!user || user.role !== 'Admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 text-center space-y-6">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center border border-red-200">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">Access Denied</h1>
        <p className="text-zinc-500 max-w-sm">
          This area is restricted to administrator accounts only. Your current role is `{user?.role || 'Guest'}`.
        </p>
        <Link href="/" className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-purple-600 text-white rounded-full font-semibold shadow-md">
          <ArrowLeft className="w-4 h-4" /> Return to Storefront
        </Link>
      </div>
    );
  }

  // Sidebar Links config
  const navLinks = [
    { href: '/admin/products', label: 'Manage Products', icon: ShoppingBag },
    { href: '/admin/categories', label: 'Manage Categories', icon: FolderHeart },
    { href: '/admin/orders', label: 'Manage Orders', icon: FileText },
    { href: '/admin/admins', label: 'Manage Admins', icon: UserIcon }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-200">
      
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-white dark:bg-zinc-900 border-b md:border-b-0 md:border-r border-zinc-200/50 dark:border-zinc-800/50 flex flex-col md:min-h-screen shrink-0 shadow-sm">
        
        {/* Sidebar Header */}
        <div className="h-16 px-6 border-b border-zinc-200/50 dark:border-zinc-800/50 flex items-center gap-2 bg-zinc-50/50 dark:bg-zinc-950/20">
          <Shield className="w-5 h-5 text-red-500" />
          <span className="font-extrabold text-base tracking-tight text-zinc-800 dark:text-zinc-100">Admin Control</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navLinks.map((link) => {
            const IconComponent = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-500/10'
                    : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-purple-600 dark:hover:text-purple-400'
                }`}
              >
                <IconComponent className="w-4 h-4 shrink-0" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Back Link Footer */}
        <div className="p-4 border-t border-zinc-200/50 dark:border-zinc-800/50">
          <Link
            href="/"
            className="flex items-center gap-2 justify-center w-full py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Store
          </Link>
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full overflow-y-auto">
        {children}
      </main>

    </div>
  );
}
