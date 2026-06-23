'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Category } from '../../../lib/types';
import { Plus, Trash2, Loader2, AlertCircle } from 'lucide-react';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await api.getCategories();
      if (res.success) {
        setCategories(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to retrieve categories.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      setErrorMsg('Please enter both name and description.');
      return;
    }

    setActionLoading(true);
    setErrorMsg('');
    try {
      const res = await api.addCategory({ name, description });
      if (res.success) {
        setSuccessMsg('Category created successfully!');
        setName('');
        setDescription('');
        loadCategories();
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create category.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure? Deleting this category will cascade delete all products within it.')) return;

    setActionLoading(true);
    setErrorMsg('');
    try {
      const res = await api.deleteCategory(id);
      if (res.success) {
        setSuccessMsg('Category deleted successfully!');
        loadCategories();
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete category.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight">Categories Administration</h1>
        <p className="text-sm text-zinc-500 mt-1">Add or remove categories to organize products in the shop.</p>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-500 p-4 rounded-2xl text-sm font-semibold">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-550 dark:text-red-400 p-4 rounded-2xl text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Split layout: Form + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Add Form */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-800 pb-2">Add New Category</h2>
          
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Category Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Desk Toys"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Description</label>
              <textarea
                required
                rows={3}
                placeholder="Brief description of products in this category..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
              />
            </div>
            
            <button
              type="submit"
              disabled={actionLoading}
              className="w-full h-11 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-99 transition-all disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Plus className="w-4 h-4" /> Create Category
                </>
              )}
            </button>
          </form>
        </div>

        {/* Categories List */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
              <span className="text-zinc-500 text-sm">Loading categories...</span>
            </div>
          ) : categories.length > 0 ? (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200/50 dark:border-zinc-800/50 text-xs font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50/50 dark:bg-zinc-950/20">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                      <td className="px-6 py-4 font-bold text-zinc-800 dark:text-zinc-200">{cat.name}</td>
                      <td className="px-6 py-4 text-zinc-500 leading-relaxed max-w-xs truncate">{cat.description}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          disabled={actionLoading}
                          className="p-2 text-zinc-400 hover:text-red-550 hover:bg-red-500/10 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
              <p className="text-zinc-500">No categories found in store catalog.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
