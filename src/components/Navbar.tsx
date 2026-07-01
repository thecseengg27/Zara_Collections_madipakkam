import React, { useState } from 'react';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  Menu, 
  X, 
  User, 
  MapPin, 
  Phone,
  Instagram
} from 'lucide-react';
import { STORE_DETAILS, MAIN_CATEGORIES } from '../types';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onSelectCategory: (category: string | null) => void;
  selectedCategory: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNavigate: (screen: 'home' | 'admin' | 'about') => void;
  currentScreen: 'home' | 'admin' | 'about';
  isAdminLoggedIn: boolean;
}

export default function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onSelectCategory,
  selectedCategory,
  searchQuery,
  onSearchChange,
  onNavigate,
  currentScreen,
  isAdminLoggedIn
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  const handleCategoryClick = (category: string | null) => {
    onNavigate('home');
    onSelectCategory(category);
    setIsMobileMenuOpen(false);
  };

  return (
    <header id="store-header" className="sticky top-0 z-40 w-full glass-effect transition-all shadow-xs">
      {/* Upper Info Banner */}
      <div id="top-announcement-bar" className="w-full bg-onion-pink text-cream py-1.5 px-4 text-xs tracking-wider flex flex-col sm:flex-row justify-between items-center gap-1 border-b border-white/20">
        <div className="flex items-center gap-1.5">
          <MapPin size={12} className="text-rose-gold-light" />
          <span>Boutique Location: {STORE_DETAILS.location}</span>
        </div>
        <div className="flex items-center gap-4">
          <a 
            href={`https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}`} 
            target="_blank" 
            rel="noreferrer" 
            className="flex items-center gap-1 hover:text-rose-gold transition"
          >
            <Phone size={11} />
            <span>Call/WhatsApp: {STORE_DETAILS.phone}</span>
          </a>
          <a 
            href={STORE_DETAILS.instagramUrl} 
            target="_blank" 
            rel="noreferrer" 
            className="flex items-center gap-1 hover:text-rose-gold transition"
          >
            <Instagram size={11} />
            <span className="hidden xs:inline">@{STORE_DETAILS.instagram}</span>
          </a>
        </div>
      </div>

      {/* Main Navbar */}
      <div id="main-navigation-bar" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between gap-4">
        
        {/* Hamburger (Mobile) */}
        <button
          id="btn-mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 -ml-2 text-onion-pink lg:hidden hover:text-rose-gold transition-colors focus:outline-none"
          aria-label="Toggle Menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Brand Logo - Centered on Mobile, Left on Desktop */}
        <div 
          id="brand-logo-container"
          onClick={() => handleCategoryClick(null)} 
          className="flex flex-col items-center lg:items-start cursor-pointer select-none"
        >
          <span className="luxury-serif text-2xl sm:text-3xl font-light italic tracking-tight text-onion-pink">
            Zara Collections
          </span>
        </div>

        {/* Desktop Category Navigation */}
        <nav id="desktop-category-nav" className="hidden lg:flex items-center space-x-8">
          <button
            id="nav-link-all"
            onClick={() => handleCategoryClick(null)}
            className={`text-sm tracking-widest uppercase font-medium pb-1 border-b-2 transition-all ${
              selectedCategory === null && currentScreen === 'home'
                ? 'border-onion-pink text-onion-pink'
                : 'border-transparent text-[#2D2D2D]/75 hover:text-onion-pink hover:border-rose-gold/30'
            }`}
          >
            All Collections
          </button>
          {MAIN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              id={`nav-link-${cat.toLowerCase()}`}
              onClick={() => handleCategoryClick(cat)}
              className={`text-sm tracking-widest uppercase font-medium pb-1 border-b-2 transition-all ${
                selectedCategory === cat && currentScreen === 'home'
                  ? 'border-onion-pink text-onion-pink'
                  : 'border-transparent text-[#2D2D2D]/75 hover:text-onion-pink hover:border-rose-gold/30'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            id="nav-link-about"
            onClick={() => {
              onNavigate('about');
              setIsMobileMenuOpen(false);
            }}
            className={`text-sm tracking-widest uppercase font-medium pb-1 border-b-2 transition-all ${
              currentScreen === 'about'
                ? 'border-onion-pink text-onion-pink'
                : 'border-transparent text-[#2D2D2D]/75 hover:text-onion-pink hover:border-rose-gold/30'
            }`}
          >
            Our Store
          </button>
        </nav>

        {/* Search, Wishlist, Cart & Admin Icons */}
        <div id="navbar-actions-group" className="flex items-center space-x-1 sm:space-x-3">
          
          {/* Search bar */}
          <div className="relative flex items-center">
            {isSearchExpanded ? (
              <div className="absolute right-0 flex items-center bg-cream-light border border-rose-gold/30 rounded-full px-3 py-1.5 shadow-sm w-48 sm:w-64 animate-fade-in">
                <input
                  id="navbar-search-input"
                  type="text"
                  placeholder="Search boutique..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-transparent border-none text-xs text-[#2D2D2D] focus:outline-none placeholder-onion-pink/40"
                  autoFocus
                />
                <button 
                  id="btn-close-search"
                  onClick={() => {
                    setIsSearchExpanded(false);
                    onSearchChange('');
                  }}
                  className="text-[#2D2D2D]/50 hover:text-onion-pink"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                id="btn-expand-search"
                onClick={() => setIsSearchExpanded(true)}
                className="p-2 text-onion-pink hover:text-rose-gold transition-colors"
                title="Search Products"
              >
                <Search size={20} />
              </button>
            )}
          </div>

          {/* Wishlist Icon */}
          <button
            id="btn-wishlist-toggle"
            onClick={onOpenWishlist}
            className="p-2 text-onion-pink hover:text-rose-gold transition-colors relative"
            title="Wishlist"
          >
            <Heart size={20} />
            {wishlistCount > 0 && (
              <span id="wishlist-badge" className="absolute top-1 right-1 bg-rose-gold text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart Icon */}
          <button
            id="btn-cart-toggle"
            onClick={onOpenCart}
            className="p-2 text-onion-pink hover:text-rose-gold transition-colors relative"
            title="Shopping Cart"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span id="cart-badge" className="absolute top-1 right-1 bg-onion-pink text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>

          {/* Admin Panel Icon */}
          <button
            id="btn-admin-navigation"
            onClick={() => onNavigate('admin')}
            className={`p-2 rounded-full transition-all flex items-center gap-1.5 ${
              currentScreen === 'admin'
                ? 'bg-onion-pink text-white'
                : 'text-[#2D2D2D] hover:text-rose-gold hover:bg-rose-gold/5'
            }`}
            title="Admin Dashboard"
          >
            <User size={20} />
            {isAdminLoggedIn && (
              <span id="admin-logged-in-dot" className="hidden md:inline-block text-[11px] font-sans tracking-wider uppercase font-semibold text-rose-gold">
                Admin
              </span>
            )}
          </button>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div id="mobile-nav-overlay" className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <div 
            id="mobile-nav-panel"
            className="w-4/5 max-w-sm h-full glass-effect shadow-2xl p-6 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col space-y-8">
              <div className="flex items-center justify-between border-b border-rose-gold/10 pb-4">
                <div className="flex flex-col">
                  <span className="luxury-serif text-xl font-light italic tracking-tight text-onion-pink">Zara Collections</span>
                </div>
                <button
                  id="btn-close-mobile-menu"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 text-onion-pink hover:text-rose-gold transition-colors"
                >
                  <X size={22} />
                </button>
              </div>

              {/* Mobile Search */}
              <div className="relative">
                <input
                  id="mobile-search-input"
                  type="text"
                  placeholder="Search boutique catalog..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-[#FAF7F2]/65 border border-rose-gold/20 rounded-full py-2 px-4 text-xs text-[#2D2D2D] focus:outline-none placeholder-onion-pink/40"
                />
                <Search size={16} className="absolute right-3 top-2.5 text-onion-pink/40" />
              </div>

              {/* Category Links */}
              <nav id="mobile-nav-links" className="flex flex-col space-y-4">
                <button
                  id="mobile-nav-all"
                  onClick={() => handleCategoryClick(null)}
                  className={`text-left text-sm tracking-widest uppercase font-semibold py-2 border-l-2 pl-3 transition-all ${
                    selectedCategory === null && currentScreen === 'home'
                      ? 'border-onion-pink text-onion-pink bg-rose-gold/5'
                      : 'border-transparent text-[#2D2D2D]/70 hover:text-onion-pink'
                  }`}
                >
                  All Collections
                </button>
                {MAIN_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    id={`mobile-nav-${cat.toLowerCase()}`}
                    onClick={() => handleCategoryClick(cat)}
                    className={`text-left text-sm tracking-widest uppercase font-semibold py-2 border-l-2 pl-3 transition-all ${
                      selectedCategory === cat && currentScreen === 'home'
                        ? 'border-onion-pink text-onion-pink bg-rose-gold/5'
                        : 'border-transparent text-[#2D2D2D]/70 hover:text-onion-pink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  id="mobile-nav-about"
                  onClick={() => {
                    onNavigate('about');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`text-left text-sm tracking-widest uppercase font-semibold py-2 border-l-2 pl-3 transition-all ${
                    currentScreen === 'about'
                      ? 'border-onion-pink text-onion-pink bg-rose-gold/5'
                      : 'border-transparent text-[#2D2D2D]/70 hover:text-onion-pink'
                  }`}
                >
                  Our Store ( Chennai )
                </button>
              </nav>
            </div>

            {/* Store Information in Mobile drawer */}
            <div className="border-t border-rose-gold/10 pt-6 text-xs text-[#2D2D2D]/75 space-y-2">
              <p className="font-semibold text-onion-pink">Zara Collections Boutique</p>
              <p className="text-[#2D2D2D]/60">{STORE_DETAILS.location}</p>
              <p className="flex items-center gap-1.5 font-medium text-rose-gold">
                <Phone size={12} /> {STORE_DETAILS.phone}
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
