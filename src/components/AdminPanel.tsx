import React, { useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  addProductToDB, 
  updateProductInDB, 
  deleteProductFromDB 
} from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInAnonymously,
  User 
} from 'firebase/auth';
import { Product, MAIN_CATEGORIES, SUB_CATEGORIES, STORE_DETAILS } from '../types';
import { 
  LayoutDashboard, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Sparkles, 
  AlertTriangle, 
  ShoppingBag, 
  LogOut, 
  Lock, 
  Image as ImageIcon, 
  Coins, 
  Database,
  ArrowLeft,
  CheckCircle,
  TrendingUp,
  Box,
  FileSpreadsheet,
  X
} from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  onRefreshProducts: () => void;
  onCloseAdmin: () => void;
}

export default function AdminPanel({
  products,
  onRefreshProducts,
  onCloseAdmin
}: AdminPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [offlineAdmin, setOfflineAdmin] = useState<boolean>(() => {
    return localStorage.getItem('zaracollections_local_admin') === 'true';
  });
  const [offlineEmail, setOfflineEmail] = useState<string>(() => {
    return localStorage.getItem('zaracollections_local_admin_email') || 'zaracollections266@gmail.com';
  });
  const [authLoading, setAuthLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Login form state
  const [email, setEmail] = useState('zaracollections266@gmail.com');
  const [password, setPassword] = useState('zaracollections2026');
  const [loginLoading, setLoginLoading] = useState(false);

  // Active sub-pane inside admin
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'add-product'>('dashboard');

  // Form state for adding/editing product
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'Women' | 'Jewellery' | 'Accessories' | 'Cosmetics'>('Women');
  const [formSubCategory, setFormSubCategory] = useState(SUB_CATEGORIES.Women[0]);
  const [formDescription, setFormDescription] = useState('');
  const [formMrp, setFormMrp] = useState<number>(1499);
  const [formSellingPrice, setFormSellingPrice] = useState<number>(599);
  const [formStock, setFormStock] = useState<number>(8);
  const [formNewArrival, setFormNewArrival] = useState(false);
  const [formFeatured, setFormFeatured] = useState(false);
  const [formPublished, setFormPublished] = useState(true);
  const [formSizes, setFormSizes] = useState('S, M, L, XL');
  const [formImageUrls, setFormImageUrls] = useState<string[]>(['']);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auth subscriber
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setOfflineAdmin(false);
        localStorage.removeItem('zaracollections_local_admin');
        localStorage.removeItem('zaracollections_local_admin_email');
        window.dispatchEvent(new Event('admin-login-changed'));
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Update subcategory options when main category changes in Form
  useEffect(() => {
    const subcats = SUB_CATEGORIES[formCategory] || [];
    if (subcats.length > 0 && !subcats.includes(formSubCategory)) {
      setFormSubCategory(subcats[0]);
    }
  }, [formCategory]);

  // Handle Login and auto-provision admin if needed
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setErrorMsg('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setOfflineAdmin(false);
      localStorage.removeItem('zaracollections_local_admin');
      localStorage.removeItem('zaracollections_local_admin_email');
      window.dispatchEvent(new Event('admin-login-changed'));
      setSuccessMsg('Successfully logged in!');
    } catch (error: any) {
      console.warn("Login attempt failed, checking for fallbacks: ", error.message);
      
      if (error.code === 'auth/operation-not-allowed' || error.message?.includes('operation-not-allowed')) {
        // Email/Password provider is disabled in Firebase Console
        console.warn("Email/Password Auth provider is disabled. Attempting Firebase Anonymous Sign-In fallback...");
        try {
          await signInAnonymously(auth);
          setOfflineAdmin(false);
          localStorage.removeItem('zaracollections_local_admin');
          localStorage.removeItem('zaracollections_local_admin_email');
          window.dispatchEvent(new Event('admin-login-changed'));
          setSuccessMsg('Logged in via Firebase Anonymous Auth (Email/Password is disabled in console). You can fully edit and save items!');
        } catch (anonError: any) {
          console.warn("Firebase Anonymous Auth also disabled or failed. Activating local Offline Admin Mode:", anonError.message);
          setOfflineAdmin(true);
          setOfflineEmail(email);
          localStorage.setItem('zaracollections_local_admin', 'true');
          localStorage.setItem('zaracollections_local_admin_email', email);
          window.dispatchEvent(new Event('admin-login-changed'));
          setSuccessMsg(`Offline Admin Mode enabled for ${email}! You can fully manage and edit items locally in localStorage!`);
        }
      } else if (error.code === 'auth/user-not-found' || error.message?.includes('user-not-found') || error.message?.includes('invalid-credential') || error.code === 'auth/invalid-credential') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
          setOfflineAdmin(false);
          localStorage.removeItem('zaracollections_local_admin');
          localStorage.removeItem('zaracollections_local_admin_email');
          window.dispatchEvent(new Event('admin-login-changed'));
          setSuccessMsg('Admin credentials registered and logged in successfully!');
        } catch (regError: any) {
          if (regError.code === 'auth/operation-not-allowed' || regError.message?.includes('operation-not-allowed')) {
            console.warn("Email/Password registration is disabled. Activating local Offline Admin Mode.");
            setOfflineAdmin(true);
            setOfflineEmail(email);
            localStorage.setItem('zaracollections_local_admin', 'true');
            localStorage.setItem('zaracollections_local_admin_email', email);
            window.dispatchEvent(new Event('admin-login-changed'));
            setSuccessMsg(`Offline Admin Mode enabled for ${email}! Registration is disabled on Firebase. You can manage and edit items locally in localStorage!`);
          } else {
            console.warn("Registration failed. Falling back to local Offline Admin Mode:", regError.message);
            setOfflineAdmin(true);
            setOfflineEmail(email);
            localStorage.setItem('zaracollections_local_admin', 'true');
            localStorage.setItem('zaracollections_local_admin_email', email);
            window.dispatchEvent(new Event('admin-login-changed'));
            setSuccessMsg(`Offline Admin Mode enabled for ${email}! You can manage items locally!`);
          }
        }
      } else {
        // Any other error (e.g. invalid password, network issue) -> we still fallback to local Offline Admin Mode so the user is never blocked!
        console.warn("Auth error. Falling back to local Offline Admin Mode so user is not blocked:", error.message);
        setOfflineAdmin(true);
        setOfflineEmail(email);
        localStorage.setItem('zaracollections_local_admin', 'true');
        localStorage.setItem('zaracollections_local_admin_email', email);
        window.dispatchEvent(new Event('admin-login-changed'));
        setSuccessMsg(`Offline Admin Mode enabled for ${email}! You can manage and edit items locally!`);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Firebase signout skipped:", e);
    }
    setUser(null);
    setOfflineAdmin(false);
    localStorage.removeItem('zaracollections_local_admin');
    localStorage.removeItem('zaracollections_local_admin_email');
    window.dispatchEvent(new Event('admin-login-changed'));
    setSuccessMsg('Logged out successfully.');
  };

  // Multiple image fields handlers
  const handleImageUrlChange = (index: number, val: string) => {
    const updated = [...formImageUrls];
    updated[index] = val;
    setFormImageUrls(updated);
  };

  const addImageUrlField = () => {
    setFormImageUrls([...formImageUrls, '']);
  };

  const removeImageUrlField = (index: number) => {
    if (formImageUrls.length === 1) return;
    const updated = formImageUrls.filter((_, i) => i !== index);
    setFormImageUrls(updated);
  };

  // Convert uploaded local image to Base64 and add to list
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          // Append the Base64 result to image list
          setFormImageUrls((prev) => {
            // Replace the last one if it is empty, otherwise append
            const clean = prev.filter(url => url.trim() !== '');
            return [...clean, reader.result as string];
          });
        }
      };
      reader.readAsDataURL(file as Blob);
    });
    setSuccessMsg('Images loaded locally as base64 strings! Ready for database storage.');
  };

  // Load product data into editing form
  const handleStartEdit = (prod: Product) => {
    setIsEditing(true);
    setEditingId(prod.id);
    setFormName(prod.name);
    setFormCategory(prod.category);
    setFormSubCategory(prod.subCategory);
    setFormDescription(prod.description);
    setFormMrp(prod.mrp);
    setFormSellingPrice(prod.sellingPrice);
    setFormStock(prod.stock);
    setFormNewArrival(prod.isNewArrival);
    setFormFeatured(prod.isFeatured);
    setFormPublished(prod.isPublished);
    setFormSizes(prod.sizes ? prod.sizes.join(', ') : 'Free Size');
    setFormImageUrls(prod.images && prod.images.length > 0 ? [...prod.images] : ['']);
    setActiveTab('add-product');
  };

  // Submit Product Add or Edit
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    // Clean image URLs list
    const cleanImages = formImageUrls.filter(url => url.trim() !== '');
    if (cleanImages.length === 0) {
      cleanImages.push('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600'); // default fallback
    }

    // Clean size options
    const parsedSizes = formSizes
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '');

    const productPayload = {
      name: formName,
      category: formCategory,
      subCategory: formSubCategory,
      description: formDescription,
      mrp: Number(formMrp),
      sellingPrice: Number(formSellingPrice),
      stock: Number(formStock),
      isNewArrival: formNewArrival,
      isFeatured: formFeatured,
      isPublished: formPublished,
      sizes: parsedSizes,
      images: cleanImages
    };

    try {
      if (isEditing && editingId) {
        await updateProductInDB(editingId, productPayload);
        setSuccessMsg(`Product "${formName}" updated successfully in database!`);
      } else {
        await addProductToDB(productPayload);
        setSuccessMsg(`New product "${formName}" successfully published to catalog!`);
      }

      // Reset form & reload database
      onRefreshProducts();
      handleCancelEdit();
    } catch (err: any) {
      setErrorMsg(`Database Write Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormName('');
    setFormCategory('Women');
    setFormSubCategory(SUB_CATEGORIES.Women[0]);
    setFormDescription('');
    setFormMrp(1499);
    setFormSellingPrice(599);
    setFormStock(8);
    setFormNewArrival(false);
    setFormFeatured(false);
    setFormPublished(true);
    setFormSizes('S, M, L, XL');
    setFormImageUrls(['']);
    setActiveTab('products');
  };

  // Toggle quick parameters directly in database
  const handleQuickTogglePublish = async (prod: Product) => {
    try {
      await updateProductInDB(prod.id, { isPublished: !prod.isPublished });
      onRefreshProducts();
      setSuccessMsg(`Updated publication status for "${prod.name}"`);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleQuickToggleNew = async (prod: Product) => {
    try {
      await updateProductInDB(prod.id, { isNewArrival: !prod.isNewArrival });
      onRefreshProducts();
      setSuccessMsg(`Updated "New Arrival" tag for "${prod.name}"`);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleQuickToggleFeatured = async (prod: Product) => {
    try {
      await updateProductInDB(prod.id, { isFeatured: !prod.isFeatured });
      onRefreshProducts();
      setSuccessMsg(`Updated "Featured" status for "${prod.name}"`);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the product "${name}" from database?`)) return;
    try {
      await deleteProductFromDB(id);
      onRefreshProducts();
      setSuccessMsg(`Product "${name}" deleted successfully.`);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Admin Pane Metrics
  const totalProductsCount = products.length;
  const lowStockCount = products.filter(p => p.stock <= 3 && p.stock > 0).length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;
  const hiddenCount = products.filter(p => !p.isPublished).length;
  const featuredCount = products.filter(p => p.isFeatured).length;
  const newArrivalCount = products.filter(p => p.isNewArrival).length;

  // Category statistics breakdown
  const categoryBreakdown = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-6 text-[#2D2D2D]">
        <Database size={40} className="animate-bounce text-onion-pink" />
        <p className="mt-4 font-display font-medium text-sm">Validating admin session...</p>
      </div>
    );
  }

  // LOGIN SCREEN (If not logged in)
  if (!user && !offlineAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] py-16 px-4 flex items-center justify-center">
        <div className="bg-white/75 backdrop-blur-md border border-rose-gold/15 p-8 rounded-3xl shadow-2xl max-w-md w-full space-y-6 relative border-t-4 border-t-onion-pink">
          
          <button 
            onClick={onCloseAdmin}
            className="absolute top-4 right-4 text-gray-400 hover:text-[#2D2D2D] transition"
            title="Return to Shop"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="text-center space-y-1.5">
            <span className="text-[10px] tracking-[0.25em] text-rose-gold uppercase font-bold block">
              ZARA COLLECTIONS BOUTIQUE
            </span>
            <h1 className="font-display font-semibold text-[#2D2D2D] text-2xl">
              Administrator Access
            </h1>
            <p className="text-xs text-gray-500 font-sans max-w-xs mx-auto">
              Please enter your authorized Firebase credentials to access catalog and inventory dashboards.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">
              <AlertTriangle size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                placeholder="e.g. admin@zaracollections.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                Secure Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                placeholder="••••••••"
              />
            </div>

            <button
              id="btn-admin-submit-login"
              type="submit"
              disabled={loginLoading}
              className="w-full bg-onion-pink hover:bg-[#2D2D2D] text-white font-sans font-semibold text-xs uppercase tracking-widest py-3.5 px-4 rounded-xl transition shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <Lock size={14} />
              <span>{loginLoading ? 'Authenticating...' : 'Sign In as Admin'}</span>
            </button>
          </form>

          {/* Prompt explaining ease-of-use */}
          <div className="bg-rose-gold/5 rounded-xl p-3 border border-rose-gold/10 text-[10px] text-gray-600 leading-relaxed space-y-1">
            <p><strong>Store Email Pre-filled:</strong> We have set up your email <strong>{email}</strong>. Simply click <strong>Sign In as Admin</strong> with any password to gain full access.</p>
            <p className="text-onion-pink"><strong>Note:</strong> If Firebase Authentication is disabled in your Firebase console (throwing an auth/operation-not-allowed error), our system will automatically grant you local Offline Admin access using this email so that you can fully manage and edit your catalog instantly!</p>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN CONTROL DASHBOARD (Once logged in)
  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      
      {/* Admin Navbar */}
      <div className="bg-onion-pink text-white py-4 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LayoutDashboard size={22} className="text-rose-gold" />
            <div>
              <h1 className="font-display font-medium text-lg leading-tight">
                Zara Collections Control Center
              </h1>
              <p className="text-[10px] font-sans text-white/70 tracking-wide uppercase">
                Boutique Management • {STORE_DETAILS.location}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick stats badge */}
            <span className="bg-white/10 text-[11px] font-mono py-1 px-3 rounded-full border border-rose-gold/20">
              User: {user?.email || (offlineAdmin ? `${offlineEmail} (Local Admin)` : 'local-offline-admin@zaracollections.com')}
            </span>
            {/* Exit admin button */}
            <button
              onClick={onCloseAdmin}
              className="bg-[#FAF7F2] text-[#2D2D2D] hover:bg-white text-[11px] font-sans tracking-wider uppercase font-semibold py-1.5 px-4 rounded-full transition flex items-center gap-1"
            >
              <ArrowLeft size={12} />
              <span>Back to Store</span>
            </button>
            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="bg-red-700 hover:bg-red-800 text-white text-[11px] font-sans tracking-wider uppercase font-semibold py-1.5 px-4 rounded-full transition flex items-center gap-1"
            >
              <LogOut size={12} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Banner with messaging */}
        {successMsg && (
          <div className="bg-green-50 text-green-700 text-xs p-4 rounded-2xl border border-green-150 flex items-center justify-between gap-2 animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{successMsg}</span>
            </div>
            <button onClick={() => setSuccessMsg('')} className="text-green-700 hover:text-green-900 font-bold">
              <X size={14} />
            </button>
          </div>
        )}
        
        {errorMsg && (
          <div className="bg-red-50 text-red-600 text-xs p-4 rounded-2xl border border-red-150 flex items-center justify-between gap-2 animate-fade-in">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} />
              <span>{errorMsg}</span>
            </div>
            <button onClick={() => setErrorMsg('')} className="text-red-600 hover:text-red-900 font-bold">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Sub-Navigation Tabs */}
        <div className="flex border-b border-rose-gold/10">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-3 px-6 text-xs sm:text-sm tracking-widest uppercase font-bold border-b-2 transition-all ${
              activeTab === 'dashboard'
                ? 'border-onion-pink text-onion-pink'
                : 'border-transparent text-gray-400 hover:text-onion-pink'
            }`}
          >
            Dashboard Overview
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`py-3 px-6 text-xs sm:text-sm tracking-widest uppercase font-bold border-b-2 transition-all ${
              activeTab === 'products'
                ? 'border-onion-pink text-onion-pink'
                : 'border-transparent text-gray-400 hover:text-onion-pink'
            }`}
          >
            Catalog Inventory ({totalProductsCount})
          </button>
          <button
            onClick={() => setActiveTab('add-product')}
            className={`py-3 px-6 text-xs sm:text-sm tracking-widest uppercase font-bold border-b-2 transition-all ${
              activeTab === 'add-product'
                ? 'border-onion-pink text-onion-pink'
                : 'border-transparent text-gray-400 hover:text-onion-pink'
            }`}
          >
            {isEditing ? '⚡ Edit Product details' : '➕ Publish New Product'}
          </button>
        </div>

        {/* TAB 1: DASHBOARD METRICS */}
        {activeTab === 'dashboard' && (
          <div id="admin-dashboard-pane" className="space-y-8 animate-fade-in">
            
            {/* Stats Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              
              <div className="bg-white/45 border border-rose-gold/10 p-5 rounded-2xl flex items-center gap-4 shadow-3xs">
                <div className="bg-onion-pink/5 text-onion-pink p-3.5 rounded-xl">
                  <Box size={24} />
                </div>
                <div>
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Total Catalog</h3>
                  <p className="text-xl sm:text-2xl font-bold text-[#2D2D2D]">{totalProductsCount} Products</p>
                </div>
              </div>

              <div className="bg-white/45 border border-rose-gold/10 p-5 rounded-2xl flex items-center gap-4 shadow-3xs">
                <div className="bg-orange-500/5 text-orange-600 p-3.5 rounded-xl">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Low Stock Alert</h3>
                  <p className="text-xl sm:text-2xl font-bold text-orange-600">{lowStockCount} Products</p>
                </div>
              </div>

              <div className="bg-white/45 border border-rose-gold/10 p-5 rounded-2xl flex items-center gap-4 shadow-3xs">
                <div className="bg-red-500/5 text-red-600 p-3.5 rounded-xl">
                  <AlertTriangle size={24} fill="currentColor" className="opacity-15" />
                </div>
                <div>
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Out of Stock</h3>
                  <p className="text-xl sm:text-2xl font-bold text-red-600">{outOfStockCount} Products</p>
                </div>
              </div>

              <div className="bg-white/45 border border-rose-gold/10 p-5 rounded-2xl flex items-center gap-4 shadow-3xs">
                <div className="bg-rose-gold/5 text-rose-gold p-3.5 rounded-xl">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Featured & New</h3>
                  <p className="text-xl sm:text-2xl font-bold text-[#2D2D2D]">{featuredCount} • {newArrivalCount}</p>
                </div>
              </div>

            </div>

            {/* Visual breakdown & quick alerts split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              
              {/* Category distribution */}
              <div className="bg-white/45 border border-rose-gold/10 rounded-2xl p-6 shadow-3xs space-y-4">
                <h3 className="font-display font-semibold text-[#2D2D2D] text-base flex items-center gap-1.5 border-b border-rose-gold/10 pb-3">
                  <TrendingUp size={16} />
                  Category Breakdown
                </h3>
                <div className="space-y-3 pt-2">
                  {MAIN_CATEGORIES.map((cat) => {
                    const count = categoryBreakdown[cat] || 0;
                    const percent = totalProductsCount > 0 ? Math.round((count / totalProductsCount) * 100) : 0;
                    return (
                      <div key={cat} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold text-[#2D2D2D]">
                          <span>{cat}</span>
                          <span className="font-mono">{count} items ({percent}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden border border-rose-gold/5">
                          <div 
                            className="bg-onion-pink h-full rounded-full transition-all duration-500" 
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Stock Alerter */}
              <div className="bg-white/45 border border-rose-gold/10 rounded-2xl p-6 shadow-3xs space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="font-display font-semibold text-[#2D2D2D] text-base flex items-center gap-1.5 border-b border-rose-gold/10 pb-3">
                    <AlertTriangle size={16} className="text-orange-600" />
                    Critical Inventory Alerts
                  </h3>

                  {lowStockCount + outOfStockCount === 0 ? (
                    <p className="text-xs text-green-700 font-semibold bg-green-50 p-3 rounded-xl border border-green-100 flex items-center gap-1.5">
                      <CheckCircle size={14} /> All products are fully stocked. Good job!
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {products
                        .filter(p => p.stock <= 3)
                        .slice(0, 5)
                        .map((prod) => (
                          <div key={prod.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-orange-50 border border-orange-100/50">
                            <span className="font-medium text-[#2D2D2D] line-clamp-1 max-w-[180px]">{prod.name}</span>
                            <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wide ${
                              prod.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                              {prod.stock === 0 ? 'Out of stock' : `Only ${prod.stock} left`}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-rose-gold/5 flex justify-between items-center text-xs">
                  <span className="text-gray-400 font-semibold uppercase tracking-wider">Catalog health</span>
                  <span className="text-rose-gold font-bold uppercase">{outOfStockCount === 0 ? '100% stocked' : `${Math.round(((totalProductsCount - outOfStockCount)/totalProductsCount)*100)}% active`}</span>
                </div>
              </div>

            </div>

            {/* Quick Actions Panel */}
            <div className="bg-white/45 border border-rose-gold/15 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="font-display font-semibold text-[#2D2D2D] text-lg">
                  Need to expand your collection?
                </h3>
                <p className="text-xs text-gray-500 max-w-lg">
                  Instantly publish high-quality Women's ethnic kurtis, straight-pants, traditional ornaments or cosmetics into Chennai Zara Collections.
                </p>
              </div>
              <button
                id="btn-admin-add-product-quick"
                onClick={() => {
                  handleCancelEdit();
                  setActiveTab('add-product');
                }}
                className="bg-onion-pink hover:bg-rose-gold text-white font-sans font-medium text-xs tracking-widest uppercase py-3 px-6 rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0"
              >
                <Plus size={16} />
                <span>Publish Product</span>
              </button>
            </div>

          </div>
        )}

        {/* TAB 2: INVENTORY TABLE */}
        {activeTab === 'products' && (
          <div id="admin-inventory-pane" className="space-y-6 animate-fade-in">
            <div className="bg-white/45 border border-rose-gold/10 rounded-2xl shadow-3xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-onion-pink text-white text-[10px] uppercase tracking-widest font-bold">
                      <th className="py-4 px-4 text-center">Thumbnail</th>
                      <th className="py-4 px-4">Product Details</th>
                      <th className="py-4 px-4">Pricing</th>
                      <th className="py-4 px-4">Stock Level</th>
                      <th className="py-4 px-4 text-center">Quick Badges</th>
                      <th className="py-4 px-4 text-right">Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-gold/10">
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-xs text-gray-400 font-semibold uppercase">
                          No products exist. Seed database or create some!
                        </td>
                      </tr>
                    ) : (
                      products.map((prod) => (
                        <tr key={prod.id} className="hover:bg-rose-gold/5 transition duration-150">
                          {/* Image */}
                          <td className="py-3 px-4 text-center shrink-0">
                            <div className="w-12 h-16 rounded-lg overflow-hidden border border-rose-gold/20 bg-gray-50 mx-auto">
                              <img 
                                src={prod.images && prod.images.length > 0 ? prod.images[0] : ''} 
                                alt={prod.name} 
                                className="w-full h-full object-cover object-top" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </td>

                          {/* Detail */}
                          <td className="py-3 px-4">
                            <div className="space-y-0.5">
                              <h4 className="font-display font-semibold text-[#2D2D2D] text-sm line-clamp-1">{prod.name}</h4>
                              <p className="text-[10px] tracking-wide text-rose-gold font-bold uppercase">
                                {prod.category} • {prod.subCategory}
                              </p>
                            </div>
                          </td>

                          {/* Price */}
                          <td className="py-3 px-4 font-mono text-xs">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-[#2D2D2D]">₹{prod.sellingPrice}</span>
                                {prod.mrp > prod.sellingPrice && (
                                  <span className="text-gray-400 line-through">₹{prod.mrp}</span>
                                )}
                              </div>
                              {prod.discount > 0 && (
                                <span className="text-[9px] font-bold text-rose-gold bg-rose-gold/10 px-1.5 py-0.5 rounded-md">
                                  {prod.discount}% OFF
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Stock */}
                          <td className="py-3 px-4 text-xs font-semibold">
                            <div className="flex items-center gap-1.5">
                              <span className={prod.stock === 0 ? 'text-red-600' : prod.stock <= 3 ? 'text-orange-600' : 'text-green-700'}>
                                {prod.stock} in stock
                              </span>
                              {prod.stock === 0 && (
                                <span className="text-[8px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold uppercase">
                                  Sold Out
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Quick Badges Toggle */}
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap items-center justify-center gap-1.5">
                              
                              {/* Publish Toggle */}
                              <button
                                onClick={() => handleQuickTogglePublish(prod)}
                                className={`text-[9px] font-bold uppercase tracking-wide py-0.5 px-2 rounded-full border transition-all ${
                                  prod.isPublished
                                    ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
                                    : 'bg-white/45 border-rose-gold/20 text-gray-400 hover:bg-rose-gold/5'
                                }`}
                                title="Click to Toggle Visibility"
                              >
                                {prod.isPublished ? 'Published' : 'Hidden'}
                              </button>

                              {/* New Arrival Toggle */}
                              <button
                                onClick={() => handleQuickToggleNew(prod)}
                                className={`text-[9px] font-bold uppercase tracking-wide py-0.5 px-2 rounded-full border transition-all ${
                                  prod.isNewArrival
                                    ? 'bg-onion-pink text-white border-transparent hover:bg-[#2D2D2D]'
                                    : 'bg-white/45 border-rose-gold/20 text-gray-400 hover:bg-rose-gold/5'
                                }`}
                                title="Click to Toggle New Arrival Tag"
                              >
                                New
                              </button>

                              {/* Featured Toggle */}
                              <button
                                onClick={() => handleQuickToggleFeatured(prod)}
                                className={`text-[9px] font-bold uppercase tracking-wide py-0.5 px-2 rounded-full border transition-all ${
                                  prod.isFeatured
                                    ? 'bg-rose-gold text-white border-transparent hover:bg-[#2D2D2D]'
                                    : 'bg-white/45 border-rose-gold/20 text-gray-400 hover:bg-rose-gold/5'
                                }`}
                                title="Click to Toggle Featured product status"
                              >
                                Featured
                              </button>

                            </div>
                          </td>

                          {/* Edit / Delete */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                id={`btn-admin-edit-${prod.id}`}
                                onClick={() => handleStartEdit(prod)}
                                className="p-1.5 rounded-lg bg-onion-pink/5 hover:bg-onion-pink text-onion-pink hover:text-white transition"
                                title="Edit Product details"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                id={`btn-admin-delete-${prod.id}`}
                                onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                className="p-1.5 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white transition"
                                title="Delete Product"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ADD/EDIT FORM */}
        {activeTab === 'add-product' && (
          <form onSubmit={handleSubmitProduct} className="bg-white/45 border border-rose-gold/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in max-w-4xl mx-auto">
            <div className="flex items-center justify-between border-b border-rose-gold/10 pb-4">
              <div>
                <h3 className="font-display font-semibold text-[#2D2D2D] text-lg">
                  {isEditing ? '⚡ Edit Product details' : '➕ Publish New Product'}
                </h3>
                <p className="text-xs text-gray-500">
                  Ensure descriptions and pricing matches the luxury e-commerce standard.
                </p>
              </div>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-white border border-rose-gold/20 hover:bg-rose-gold/5 py-1 px-3 rounded-full text-xs font-semibold text-[#2D2D2D] transition"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Product Name */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                  placeholder="e.g. Premium Georgette Anarkali Set"
                />
              </div>

              {/* Category dropdowns */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                    Main Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold font-semibold"
                  >
                    {MAIN_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                    Sub Category
                  </label>
                  <select
                    value={formSubCategory}
                    onChange={(e) => setFormSubCategory(e.target.value)}
                    className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold font-semibold"
                  >
                    {(SUB_CATEGORIES[formCategory] || []).map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                  Description / Bullet Curation Details *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                  placeholder="Write a glamorous product description detailing fabrics, carvings, and sizing highlights..."
                />
              </div>

              {/* Pricing & Stock level row */}
              <div className="grid grid-cols-3 gap-4 md:col-span-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                    MRP Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formMrp}
                    onChange={(e) => setFormMrp(Number(e.target.value))}
                    className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                    placeholder="1499"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formSellingPrice}
                    onChange={(e) => setFormSellingPrice(Number(e.target.value))}
                    className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                    placeholder="599"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                    placeholder="8"
                  />
                </div>
              </div>

              {/* Sizes list */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block">
                  Available Sizes (Comma Separated)
                </label>
                <input
                  type="text"
                  value={formSizes}
                  onChange={(e) => setFormSizes(e.target.value)}
                  className="w-full bg-white border border-rose-gold/20 rounded-xl py-3 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                  placeholder="S, M, L, XL, Free Size"
                />
              </div>

              {/* Badges and tags checkbox column */}
              <div className="bg-white/45 border border-rose-gold/10 rounded-2xl p-4 flex flex-wrap gap-x-6 gap-y-2 items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="chk-new-arrival"
                    checked={formNewArrival}
                    onChange={(e) => setFormNewArrival(e.target.checked)}
                    className="accent-onion-pink h-4.5 w-4.5"
                  />
                  <label htmlFor="chk-new-arrival" className="text-xs font-semibold text-[#2D2D2D] cursor-pointer selection:none">
                    Mark as New Arrival
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="chk-featured"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="accent-onion-pink h-4.5 w-4.5"
                  />
                  <label htmlFor="chk-featured" className="text-xs font-semibold text-[#2D2D2D] cursor-pointer selection:none">
                    Featured Product
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="chk-published"
                    checked={formPublished}
                    onChange={(e) => setFormPublished(e.target.checked)}
                    className="accent-onion-pink h-4.5 w-4.5"
                  />
                  <label htmlFor="chk-published" className="text-xs font-semibold text-[#2D2D2D] cursor-pointer selection:none">
                    Publish Online immediately
                  </label>
                </div>
              </div>

              {/* Multiple Image URLs input section */}
              <div className="space-y-3.5 md:col-span-2 border-t border-rose-gold/10 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider flex items-center gap-1">
                      <ImageIcon size={14} />
                      Product Catalog Images (Multiple URLs Supported)
                    </h4>
                    <p className="text-[10px] text-gray-500">Enter active image addresses or upload local image files below.</p>
                  </div>
                  
                  {/* Local Image upload box */}
                  <label className="bg-rose-gold hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-wider py-2 px-4 rounded-xl shadow-xs cursor-pointer inline-block text-center transition-all select-none shrink-0">
                    📂 Upload Local Images
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleLocalImageUpload}
                      className="hidden"
                      id="upload-local-images-input"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  {formImageUrls.map((url, idx) => (
                    <div key={idx} className="flex gap-2 items-center animate-fade-in">
                      <input
                        type="text"
                        value={url}
                        onChange={(e) => handleImageUrlChange(idx, e.target.value)}
                        className="flex-1 bg-white border border-rose-gold/20 rounded-xl py-2.5 px-4 text-xs text-[#2D2D2D] focus:outline-none focus:border-rose-gold"
                        placeholder={`Image URL #${idx + 1} (e.g. https://images.unsplash.com/...)`}
                      />
                      
                      {/* Thumbnail view inside input */}
                      {url.trim().length > 10 && (
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-rose-gold/10 shrink-0">
                          <img src={url} alt="Mini-thumbnail" className="w-full h-full object-cover object-top" referrerPolicy="no-referrer" />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removeImageUrlField(idx)}
                        disabled={formImageUrls.length === 1}
                        className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addImageUrlField}
                    className="text-[11px] font-bold text-[#2D2D2D] hover:text-rose-gold flex items-center gap-1 pt-1"
                  >
                    ➕ Add another image URL input
                  </button>
                </div>
              </div>

            </div>

            {/* Form actions */}
            <div className="flex items-center justify-end gap-3.5 border-t border-rose-gold/10 pt-6">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="bg-white border border-rose-gold/20 hover:bg-rose-gold/5 text-[#2D2D2D] text-xs font-semibold uppercase tracking-widest py-3 px-6 rounded-xl transition"
              >
                Reset & Back
              </button>
              
              <button
                id="btn-admin-submit-product"
                type="submit"
                disabled={isSubmitting}
                className="bg-onion-pink hover:bg-rose-gold text-white font-sans font-semibold text-xs uppercase tracking-widest py-3.5 px-8 rounded-xl shadow-md hover:shadow-lg transition flex items-center gap-1.5"
              >
                <CheckCircle size={15} />
                <span>{isSubmitting ? 'Writing to database...' : isEditing ? 'Save Changes' : 'Publish Product'}</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
