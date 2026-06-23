'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Product, Category } from '../../../lib/types';
import { Plus, Edit2, Trash2, Loader2, X, UploadCloud, AlertCircle, ShoppingBag } from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form / Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [stockQuantity, setStockQuantity] = useState(0);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUploading, setImageUploading] = useState(false);

  async function loadData() {
    setLoading(true);
    setErrorMsg('');
    
    // Fetch products
    try {
      const prodRes = await api.getProducts();
      if (prodRes.success) setProducts(prodRes.data);
    } catch (err: any) {
      setErrorMsg(prev => (prev ? prev + '; ' : '') + 'Products: ' + err.message);
    }

    // Fetch categories
    try {
      const catRes = await api.getCategories();
      if (catRes.success) {
        setCategories(catRes.data);
        if (catRes.data.length > 0) setCategoryId(catRes.data[0].id);
      }
    } catch (err: any) {
      setErrorMsg(prev => (prev ? prev + '; ' : '') + 'Categories: ' + err.message);
    }
    
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice(0);
    setStockQuantity(0);
    if (categories.length > 0) setCategoryId(categories[0].id);
    setImageUrls([]);
    setShowModal(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setDescription(prod.description);
    setPrice(prod.price);
    setStockQuantity(prod.stockQuantity);
    setCategoryId(prod.categoryId);
    setImageUrls(prod.productImages ? prod.productImages.map(img => img.imageUrl) : []);
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setImageUploading(true);
    setErrorMsg('');
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await api.uploadImage(file);
        if (res.success) {
          uploadedUrls.push(res.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setImageUrls(prev => [...prev, ...uploadedUrls]);
        setSuccessMsg(`Successfully uploaded ${uploadedUrls.length} image(s) to Cloudinary!`);
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Image upload failed.');
    } finally {
      setImageUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || price <= 0 || stockQuantity < 0 || !categoryId) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    setActionLoading(true);
    setErrorMsg('');
    try {
      const imagesList = imageUrls.map(url => ({ imageUrl: url }));

      if (editingProduct) {
        // Edit Product
        const payload = {
          name,
          description,
          price,
          stockQuantity,
          categoryId,
          imageUrls: imageUrls
        };
        const res = await api.updateProduct(editingProduct.id, payload);
        if (res.success) {
          setSuccessMsg('Product updated successfully!');
          setShowModal(false);
          loadData();
        }
      } else {
        // Add Product
        const payload = {
          name,
          description,
          price,
          stockQuantity,
          categoryId,
          productImages: imagesList
        };
        const res = await api.addProduct(payload);
        if (res.success) {
          setSuccessMsg('Product added successfully!');
          setShowModal(false);
          loadData();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save product details.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    setActionLoading(true);
    setErrorMsg('');
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        setSuccessMsg('Product deleted successfully!');
        loadData();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete product.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Products Administration</h1>
          <p className="text-sm text-zinc-500 mt-1">Create, update, and manage your inventory items.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-2xl shadow-md transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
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

      {/* Products list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          <span className="text-zinc-500 text-sm">Fetching product inventory...</span>
        </div>
      ) : products.length > 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200/50 dark:border-zinc-800/50 text-xs font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50/50 dark:bg-zinc-950/20">
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
                {products.map((prod) => {
                  const categoryName = categories.find((c) => c.id === prod.categoryId)?.name || 'Unknown';
                  const primaryImage = prod.productImages && prod.productImages.length > 0
                    ? prod.productImages[0].imageUrl
                    : 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=100&auto=format&fit=crop&q=60';

                  return (
                    <tr key={prod.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/10 dark:border-zinc-800">
                          <img src={primaryImage} alt="" className="w-full h-full object-cover" />
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-zinc-800 dark:text-zinc-200 max-w-[200px] truncate">
                        {prod.name}
                      </td>
                      <td className="px-6 py-4 text-zinc-500 font-semibold">{categoryName}</td>
                      <td className="px-6 py-4 font-extrabold text-zinc-950 dark:text-zinc-100">
                        ${prod.price.toFixed(2)}
                      </td>
                      <td className={`px-6 py-4 font-bold ${prod.stockQuantity <= 0 ? 'text-red-500' : 'text-zinc-500'}`}>
                        {prod.stockQuantity} pcs
                      </td>
                      <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="p-2 text-zinc-400 hover:text-purple-600 hover:bg-purple-500/10 rounded-xl transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          disabled={actionLoading}
                          className="p-2 text-zinc-400 hover:text-red-550 hover:bg-red-500/10 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <ShoppingBag className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold">No products in catalog</h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-450 mt-1">Get started by creating your first product card.</p>
        </div>
      )}

      {/* Modal Overlay for Add / Edit */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl w-full max-w-xl p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setShowModal(false)}
              className="absolute right-4 top-4 p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-extrabold">
              {editingProduct ? 'Edit Product Details' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wireless Ergonomic Mouse"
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
                  placeholder="Provide product details, specs, sizes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.01"
                    value={price || ''}
                    onChange={(e) => setPrice(parseFloat(e.target.value))}
                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(parseInt(e.target.value))}
                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(parseInt(e.target.value))}
                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cloudinary Image upload */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Product Images</label>
                  <div className="relative">
                    <input
                      type="file"
                      id="image-file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="image-file"
                      className="w-full h-11 border border-dashed border-zinc-300 dark:border-zinc-800 hover:border-purple-600 hover:bg-purple-500/5 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-xs text-zinc-500 font-semibold transition-all"
                    >
                      {imageUploading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-purple-655" />
                      ) : (
                        <UploadCloud className="w-4 h-4 text-zinc-450" />
                      )}
                      {imageUploading ? 'Uploading to cloud...' : 'Upload Image file(s)'}
                    </label>
                  </div>
                </div>
              </div>

              {/* Uploaded images list / preview */}
              {imageUrls.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Uploaded Images ({imageUrls.length})</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto p-1 border border-zinc-200/50 dark:border-zinc-800/50 rounded-2xl bg-zinc-50/50 dark:bg-zinc-950/20">
                    {imageUrls.map((url, idx) => (
                      <div key={idx} className="flex gap-3 items-center p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 relative shadow-xs">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-zinc-100 dark:bg-zinc-800">
                          <img src={url} alt="Preview" className="w-full h-full object-cover" />
                          {idx === 0 && (
                            <span className="absolute bottom-0 inset-x-0 text-[8px] font-bold text-center bg-purple-600 text-white py-0.5 uppercase tracking-wider">
                              Primary
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-450 truncate flex-1 font-mono">{url}</span>
                        <button
                          type="button"
                          onClick={() => setImageUrls(prev => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-zinc-800 rounded-lg shrink-0 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={actionLoading || imageUploading}
                className="w-full h-12 mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-lg active:scale-99 transition-all disabled:opacity-50"
              >
                {actionLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Save Product Details'
                )}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
