import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CategoryFilter from './components/CategoryFilter';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import AboutContactFaq from './components/AboutContactFaq';
import AdminPanel from './components/AdminPanel';
import { Product, CartItem, WishlistItem, STORE_DETAILS } from './types';
import { getProductsFromDB, seedDemoProductsIfEmpty, auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  ShoppingBag, 
  Heart, 
  MapPin, 
  Instagram, 
  Phone, 
  Truck, 
  Award, 
  Lock, 
  Sparkles, 
  Search, 
  RefreshCw,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function App() {
  // Database States
  const [products, setProducts] = useState<Product[]>([]);
  const [dbLoading, setDbLoading] = useState(true);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Wishlist States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  // UI Interactive States
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  
  // Navigation Screen State
  const [currentScreen, setCurrentScreen] = useState<'home' | 'admin' | 'about'>('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // 1. Initial Mount: Load database & session
  useEffect(() => {
    // Sync Admin session
    const syncAdminState = () => {
      const isLocalAdmin = localStorage.getItem('zaracollections_local_admin') === 'true';
      setIsAdminLoggedIn(!!auth.currentUser || isLocalAdmin);
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      syncAdminState();
    });

    window.addEventListener('admin-login-changed', syncAdminState);
    window.addEventListener('storage', syncAdminState);

    // Load products
    fetchAndSeedProducts();

    // Load Cart & Wishlist from localStorage
    try {
      const storedCart = localStorage.getItem('zaracollections_cart');
      if (storedCart) setCart(JSON.parse(storedCart));

      const storedWishlist = localStorage.getItem('zaracollections_wishlist');
      if (storedWishlist) setWishlist(JSON.parse(storedWishlist));
    } catch (e) {
      console.warn("Could not read localStorage: ", e);
    }

    return () => {
      unsubscribeAuth();
      window.removeEventListener('admin-login-changed', syncAdminState);
      window.removeEventListener('storage', syncAdminState);
    };
  }, []);

  // 2. Persistent Save Cart & Wishlist
  useEffect(() => {
    try {
      localStorage.setItem('zaracollections_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('zaracollections_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.warn(e);
    }
  }, [wishlist]);

  // Load from DB & Seed if empty
  const fetchAndSeedProducts = async () => {
    setDbLoading(true);
    try {
      // First try fetching
      let data = await getProductsFromDB();
      if (data.length === 0) {
        // Seed and fetch seeded
        console.log("Database is empty, seeding with 30 premium products...");
        data = await seedDemoProductsIfEmpty();
      }
      setProducts(data);
    } catch (error) {
      console.error("Error loading catalogue: ", error);
    } finally {
      setDbLoading(false);
    }
  };

  // Cart Handlers
  const handleAddToCart = (product: Product, size: string) => {
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size
      );

      if (existingIdx > -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += 1;
        return updated;
      } else {
        return [...prevCart, { product, quantity: 1, selectedSize: size }];
      }
    });
    // Visual trigger: open bag drawer immediately
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, size: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(productId, size);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId && item.selectedSize === size
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string, size: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.product.id === productId && item.selectedSize === size))
    );
  };

  // Wishlist Handlers
  const handleToggleWishlist = (product: Product) => {
    setWishlist((prevWish) => {
      const isPresent = prevWish.some((item) => item.product.id === product.id);
      if (isPresent) {
        return prevWish.filter((item) => item.product.id !== product.id);
      } else {
        return [...prevWish, { id: product.id, product }];
      }
    });
  };

  const handleMoveWishlistToCart = (product: Product) => {
    const size = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size';
    handleAddToCart(product, size);
  };

  // Screen selection reset helper
  const handleSelectCategory = (cat: string | null) => {
    setSelectedCategory(cat);
    setSelectedSubCategory(null);
  };

  // Filter products by search and category
  const getFilteredProducts = () => {
    return products.filter((prod) => {
      // Must be published to view in store (admins can see hidden ones in their dashboard)
      if (!prod.isPublished) return false;

      const matchesCategory = !selectedCategory || prod.category === selectedCategory;
      const matchesSubCategory = !selectedSubCategory || prod.subCategory === selectedSubCategory;
      const matchesSearch =
        !searchQuery ||
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.subCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSubCategory && matchesSearch;
    });
  };

  const filteredProducts = getFilteredProducts();

  // Subsections
  const newArrivalsList = filteredProducts.filter((p) => p.isNewArrival);
  const featuredList = filteredProducts.filter((p) => p.isFeatured);
  const generalList = filteredProducts.filter((p) => !p.isNewArrival && !p.isFeatured);

  const cartTotalCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div id="zaracollections-app" className="bg-[#FAF7F2] min-h-screen text-[#2D2D2D] font-sans selection:bg-rose-gold selection:text-white flex flex-col justify-between">
      
      {/* 1. Header Navigation */}
      <Navbar
        cartCount={cartTotalCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onSelectCategory={handleSelectCategory}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={setCurrentScreen}
        currentScreen={currentScreen}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* 2. Main Visual Body */}
      <main className="flex-1">
        
        {/* VIEW A: OUR BOUTIQUE / ABOUT US SCREEN */}
        {currentScreen === 'about' && (
          <AboutContactFaq />
        )}

        {/* VIEW B: ADMINISTRATOR CONTROL DASHBOARD */}
        {currentScreen === 'admin' && (
          <AdminPanel
            products={products}
            onRefreshProducts={fetchAndSeedProducts}
            onCloseAdmin={() => setCurrentScreen('home')}
          />
        )}

        {/* VIEW C: HOMEPAGE CLIENT EXPERIENCES */}
        {currentScreen === 'home' && (
          <div className="space-y-12 sm:space-y-16">
            
            {/* Elegant Hero sliders */}
            {!selectedCategory && !searchQuery && (
              <Hero 
                onExplore={() => {
                  const el = document.getElementById('catalog-anchor');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                onContact={() => setCurrentScreen('about')}
              />
            )}

            {/* Scrolling Collections tabs */}
            <div id="catalog-anchor" className="scroll-mt-24">
              <CategoryFilter
                selectedCategory={selectedCategory}
                selectedSubCategory={selectedSubCategory}
                onSelectCategory={handleSelectCategory}
                onSelectSubCategory={setSelectedSubCategory}
              />
            </div>

            {/* Interactive Catalog Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-16">
              
              {/* Loader */}
              {dbLoading ? (
                <div id="catalog-spinner" className="flex flex-col items-center justify-center py-24 text-onion-pink space-y-4">
                  <RefreshCw size={36} className="animate-spin text-rose-gold" />
                  <p className="luxury-serif font-light text-sm tracking-wide">Loading premium curations...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                /* Empty state of catalog */
                <div id="catalog-empty" className="glass-effect rounded-3xl p-12 text-center space-y-4 max-w-lg mx-auto shadow-sm">
                  <div className="bg-rose-gold/10 p-5 rounded-full w-16 h-16 flex items-center justify-center text-rose-gold mx-auto">
                    <Search size={28} />
                  </div>
                  <h3 className="luxury-serif text-lg font-light text-[#2D2D2D]">No Curations Match</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                    We couldn't find any products matching <strong>"{searchQuery || selectedSubCategory || selectedCategory}"</strong> in our Madipakkam boutique database. Try resetting filters.
                  </p>
                  <button
                    id="btn-catalog-reset"
                    onClick={() => {
                      setSelectedCategory(null);
                      setSelectedSubCategory(null);
                      setSearchQuery('');
                    }}
                    className="bg-onion-pink text-white font-sans font-medium text-xs tracking-widest uppercase py-2.5 px-6 rounded-full hover:bg-rose-gold transition"
                  >
                    Clear Search Filters
                  </button>
                </div>
              ) : (
                /* Loaded products list split into sub-sections */
                <div className="space-y-16">
                  
                  {/* Section A: New Arrivals Slider / Grid */}
                  {newArrivalsList.length > 0 && (
                    <div id="section-new-arrivals" className="space-y-6">
                      <div className="flex justify-between items-baseline border-b border-rose-gold/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} className="text-rose-gold" />
                          <h2 className="luxury-serif text-xl sm:text-2xl font-light text-[#2D2D2D]">
                            New Arrivals
                          </h2>
                        </div>
                        <span className="text-[10px] tracking-wider uppercase font-bold text-onion-pink/60">
                          Boutique Exclusives ({newArrivalsList.length})
                        </span>
                      </div>
                      
                      <div id="new-arrivals-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                        {newArrivalsList.map((prod) => (
                          <ProductCard
                            key={prod.id}
                            product={prod}
                            onViewDetails={setActiveProduct}
                            onToggleWishlist={handleToggleWishlist}
                            isWishlisted={wishlist.some((w) => w.product.id === prod.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Secondary Promo Banner - Luxury Visuals */}
                  {!selectedCategory && !searchQuery && (
                    <div id="boutique-featured-banner" className="bg-onion-pink rounded-3xl overflow-hidden relative shadow-lg text-white flex flex-col md:flex-row items-center justify-between p-8 sm:p-12 gap-8 border border-rose-gold/10">
                      <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/10 pointer-events-none" />
                      <div className="space-y-4 max-w-lg relative z-10">
                        <span className="text-[10px] tracking-[0.25em] text-rose-gold-light uppercase font-bold block">
                          MADIPAKKAM EXCLUSIVES
                        </span>
                        <h2 className="luxury-serif font-light text-2xl sm:text-3xl leading-tight">
                          Experience Authentic Luxury Craftsmanship
                        </h2>
                        <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-sans">
                          All our Banarasi sets, mulmul kurtis, oxidised silver anklets and designer bangles are handpicked by stylists directly from local master-weavers and heritage craftsmen.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4 shrink-0 relative z-10 w-full sm:w-auto">
                        <button
                          onClick={() => setCurrentScreen('about')}
                          className="bg-white text-[#2D2D2D] font-sans font-semibold text-[11px] tracking-wider uppercase py-3.5 px-6 rounded-xl hover:bg-[#FAF7F2] transition text-center"
                        >
                          Our Store Details
                        </button>
                        <a
                          href={`https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}?text=${encodeURIComponent("Hi Zara Collections, I am looking for custom wedding dress selections.")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="border border-white text-white hover:bg-white hover:text-onion-pink font-sans font-semibold text-[11px] tracking-wider uppercase py-3.5 px-6 rounded-xl transition text-center"
                        >
                          Request Custom Sizing
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Section B: Featured Collection */}
                  {featuredList.length > 0 && (
                    <div id="section-featured" className="space-y-6">
                      <div className="flex justify-between items-baseline border-b border-rose-gold/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Award size={16} className="text-rose-gold" />
                          <h2 className="luxury-serif text-xl sm:text-2xl font-light text-[#2D2D2D]">
                            Boutique Best Sellers
                          </h2>
                        </div>
                        <span className="text-[10px] tracking-wider uppercase font-bold text-onion-pink/60">
                          Highly Coveted ({featuredList.length})
                        </span>
                      </div>
                      
                      <div id="featured-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                        {featuredList.map((prod) => (
                          <ProductCard
                            key={prod.id}
                            product={prod}
                            onViewDetails={setActiveProduct}
                            onToggleWishlist={handleToggleWishlist}
                            isWishlisted={wishlist.some((w) => w.product.id === prod.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Section C: Complete Collection */}
                  {generalList.length > 0 && (
                    <div id="section-general" className="space-y-6">
                      <div className="flex justify-between items-baseline border-b border-rose-gold/10 pb-3">
                        <div className="flex items-center gap-2">
                          <ShoppingBag size={16} className="text-rose-gold" />
                          <h2 className="luxury-serif text-xl sm:text-2xl font-light text-[#2D2D2D]">
                            More Fine Selections
                          </h2>
                        </div>
                        <span className="text-[10px] tracking-wider uppercase font-bold text-onion-pink/60">
                          Catalog items ({generalList.length})
                        </span>
                      </div>
                      
                      <div id="general-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                        {generalList.map((prod) => (
                          <ProductCard
                            key={prod.id}
                            product={prod}
                            onViewDetails={setActiveProduct}
                            onToggleWishlist={handleToggleWishlist}
                            isWishlisted={wishlist.some((w) => w.product.id === prod.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Store Information footer anchor */}
            {!selectedCategory && !searchQuery && (
              <div className="bg-[#F2EDE7]/40 border-t border-rose-gold/10 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
                    <div className="space-y-3 p-4">
                      <div className="text-rose-gold w-10 h-10 bg-[#FAF7F2]/45 border border-rose-gold/20 rounded-full flex items-center justify-center mx-auto sm:mx-0">
                        <MapPin size={20} />
                      </div>
                      <h3 className="luxury-serif font-medium text-[#2D2D2D] text-base">Visit Chennai Boutique</h3>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans">
                        Sadasivam Nagar, Madipakkam, Chennai. Come explore multiple varieties of Nighties, Kurtis, Traditional Earrings, Glass Bangles, and Cosmetics.
                      </p>
                    </div>
                    <div className="space-y-3 p-4">
                      <div className="text-rose-gold w-10 h-10 bg-[#FAF7F2]/45 border border-rose-gold/20 rounded-full flex items-center justify-center mx-auto sm:mx-0">
                        <Clock size={20} />
                      </div>
                      <h3 className="luxury-serif font-medium text-[#2D2D2D] text-base">Boutique Timings</h3>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans">
                        Monday to Sunday: 10:00 AM - 9:00 PM. High-quality support and order processing are active continuously on WhatsApp daily.
                      </p>
                    </div>
                    <div className="space-y-3 p-4">
                      <div className="text-rose-gold w-10 h-10 bg-[#FAF7F2]/45 border border-rose-gold/20 rounded-full flex items-center justify-center mx-auto sm:mx-0">
                        <Truck size={20} />
                      </div>
                      <h3 className="luxury-serif font-medium text-[#2D2D2D] text-base">Local Deliveries</h3>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans">
                        Complimentary free shipping anywhere in Sadasivam Nagar and Madipakkam. Safe courier service across Chennai city and Tamil Nadu districts.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* 3. Global Classic Dark Slate Footer */}
      <footer id="store-global-footer" className="bg-[#1c1a18] text-[#e0dad5] border-t border-rose-gold/10 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 items-start">
            
            {/* Column A: Boutique Bio */}
            <div className="space-y-4">
              <div className="flex flex-col">
                <span className="luxury-serif text-2xl font-light italic tracking-tight text-white">
                  Zara Collections
                </span>
              </div>
              <p className="text-xs text-[#b8b0a9] leading-relaxed font-sans">
                A premium, high-end design boutique situated in Madipakkam, Chennai. Curators of exquisite ethnic fabrics, heritage necklaces, and cosmetic lines.
              </p>
            </div>

            {/* Column B: Primary Curated Categories */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-cream uppercase tracking-widest">
                Our Collections
              </h4>
              <ul className="space-y-2 text-xs text-[#b8b0a9] font-sans">
                <li><button onClick={() => handleSelectCategory('Women')} className="hover:text-rose-gold transition">Women's Ethnic Wear</button></li>
                <li><button onClick={() => handleSelectCategory('Jewellery')} className="hover:text-rose-gold transition">Heritage Jewellery</button></li>
                <li><button onClick={() => handleSelectCategory('Accessories')} className="hover:text-rose-gold transition">Chic Hair Accessories</button></li>
                <li><button onClick={() => handleSelectCategory('Cosmetics')} className="hover:text-rose-gold transition">Luxe Cosmetic Items</button></li>
              </ul>
            </div>

            {/* Column C: Quick store menu links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-cream uppercase tracking-widest">
                Quick Menu
              </h4>
              <ul className="space-y-2 text-xs text-[#b8b0a9] font-sans">
                <li><button onClick={() => { setCurrentScreen('home'); setSelectedCategory(null); }} className="hover:text-rose-gold transition">Home Catalogue</button></li>
                <li><button onClick={() => setCurrentScreen('about')} className="hover:text-rose-gold transition">FAQ & Return Policy</button></li>
                <li><button onClick={() => setCurrentScreen('about')} className="hover:text-rose-gold transition">Contact & Map Address</button></li>
                <li><button onClick={() => setCurrentScreen('admin')} className="hover:text-rose-gold transition flex items-center gap-1">🔒 Admin Panel</button></li>
              </ul>
            </div>

            {/* Column D: Store details */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-cream uppercase tracking-widest font-display">
                Zara Collections Chennai
              </h4>
              <p className="text-xs text-[#b8b0a9] leading-relaxed font-sans">
                Sadasivam Nagar, Madipakkam,<br />
                Chennai, Tamil Nadu 600091
              </p>
              <div className="pt-2 text-xs space-y-1.5 font-sans font-semibold text-rose-gold-light">
                <a href={`tel:${STORE_DETAILS.phone}`} className="block hover:underline">
                  📞 {STORE_DETAILS.phone}
                </a>
                <a 
                  href={`https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="block hover:underline"
                >
                  💬 WhatsApp order chat
                </a>
              </div>
            </div>

          </div>

          {/* Bottom attribution and credentials bar */}
          <div className="border-t border-rose-gold/10 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8c8279] gap-4">
            <p className="text-center sm:text-left">
              &copy; 2026 Zara Collections Boutique, Madipakkam, Chennai. All rights reserved.
            </p>
            <div className="flex items-center space-x-4">
              <a href={STORE_DETAILS.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-cream transition">
                <Instagram size={16} />
              </a>
              <span>•</span>
              <button onClick={() => setCurrentScreen('admin')} className="hover:text-cream transition flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest">
                <Lock size={10} /> Admin Portal
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* 4. Overlay Popups, Modals, and sliding drawers */}
      {/* Product Detail Modal */}
      {activeProduct && (
        <ProductModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlist.some((w) => w.product.id === activeProduct.id)}
          isInCart={cart.some((item) => item.product.id === activeProduct.id)}
        />
      )}

      {/* Sliding Shopping Bag Cart */}
      {isCartOpen && (
        <CartDrawer
          cartItems={cart}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveFromCart}
        />
      )}

      {/* Sliding Wishlist drawer */}
      {isWishlistOpen && (
        <WishlistDrawer
          wishlistItems={wishlist}
          onClose={() => setIsWishlistOpen(false)}
          onRemoveFromWishlist={(id) => setWishlist(wishlist.filter((w) => w.id !== id))}
          onViewProduct={(prod) => {
            setActiveProduct(prod);
            setIsWishlistOpen(false);
          }}
          onMoveToCart={handleMoveWishlistToCart}
        />
      )}

    </div>
  );
}
