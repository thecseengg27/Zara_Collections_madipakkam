import React from 'react';
import { WishlistItem } from '../types';
import { X, Heart, Eye, Trash2, ShoppingBag } from 'lucide-react';

interface WishlistDrawerProps {
  wishlistItems: WishlistItem[];
  onClose: () => void;
  onRemoveFromWishlist: (productId: string) => void;
  onViewProduct: (product: any) => void;
  onMoveToCart: (product: any) => void;
}

export default function WishlistDrawer({
  wishlistItems,
  onClose,
  onRemoveFromWishlist,
  onViewProduct,
  onMoveToCart
}: WishlistDrawerProps) {
  
  const handleMoveToCart = (item: WishlistItem) => {
    onMoveToCart(item.product);
    onRemoveFromWishlist(item.product.id);
  };

  return (
    <div id="wishlist-drawer-container" className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Panel */}
      <div 
        id="wishlist-drawer-panel"
        className="relative w-full max-w-md h-full glass-effect shadow-2xl flex flex-col justify-between z-10 animate-slide-left"
      >
        {/* Header */}
        <div className="p-5 border-b border-rose-gold/10 flex items-center justify-between bg-[#FAF7F2]/45">
          <div className="flex items-center gap-2">
            <Heart size={20} className="text-[#2D2D2D] fill-rose-gold" />
            <h2 className="luxury-serif font-light text-[#2D2D2D] text-lg">
              Your Wishlist
            </h2>
            <span className="bg-rose-gold text-white text-[10px] py-0.5 px-2 rounded-full font-bold">
              {wishlistItems.length}
            </span>
          </div>
          <button
            id="btn-close-wishlist"
            onClick={onClose}
            className="p-1 rounded-full text-[#2D2D2D] hover:text-rose-gold hover:bg-rose-gold/5 transition"
            aria-label="Close Wishlist"
          >
            <X size={20} />
          </button>
        </div>

        {/* Wishlist Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {wishlistItems.length === 0 ? (
            <div id="wishlist-empty-state" className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="bg-rose-gold/10 p-6 rounded-full text-rose-gold">
                <Heart size={48} />
              </div>
              <h3 className="luxury-serif text-[#2D2D2D] text-lg">Your wishlist is empty</h3>
              <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
                Save your favorite traditional wear, elegant earrings, bangles and cosmetic products so you don't miss out!
              </p>
              <button
                id="btn-wishlist-explore"
                onClick={onClose}
                className="bg-onion-pink text-white font-sans font-medium text-xs tracking-widest uppercase py-3 px-6 rounded-full hover:bg-rose-gold transition-all shadow-sm"
              >
                Explore Boutique
              </button>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div
                key={item.id}
                id={`wishlist-item-${item.product.id}`}
                className="bg-white/45 border border-rose-gold/15 p-4 rounded-2xl flex gap-3.5 relative shadow-xs hover:shadow-md transition"
              >
                {/* Image */}
                <div 
                  className="w-18 h-24 rounded-xl overflow-hidden shrink-0 bg-gray-100 cursor-pointer"
                  onClick={() => onViewProduct(item.product)}
                >
                  <img
                    src={item.product.images && item.product.images.length > 0 ? item.product.images[0] : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600'}
                    alt={item.product.name}
                    className="w-full h-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 
                        className="luxury-serif font-medium text-[#2D2D2D] text-sm line-clamp-1 cursor-pointer hover:text-rose-gold"
                        onClick={() => onViewProduct(item.product)}
                      >
                        {item.product.name}
                      </h4>
                      <button
                        id={`btn-wishlist-remove-${item.product.id}`}
                        onClick={() => onRemoveFromWishlist(item.product.id)}
                        className="text-gray-400 hover:text-red-500 transition"
                        title="Remove from Wishlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="text-[10px] tracking-wide text-rose-gold font-bold uppercase">
                      {item.product.subCategory}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    {/* Prices */}
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-sans font-bold text-[#2D2D2D] text-sm">
                        ₹{item.product.sellingPrice}
                      </span>
                      {item.product.mrp > item.product.sellingPrice && (
                        <span className="font-sans text-gray-400 text-[10px] line-through">
                          ₹{item.product.mrp}
                        </span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        id={`btn-wishlist-view-${item.product.id}`}
                        onClick={() => onViewProduct(item.product)}
                        className="p-1.5 border border-rose-gold/20 rounded-lg text-[#2D2D2D] hover:border-rose-gold hover:bg-white/30 transition"
                        title="Quick View"
                      >
                        <Eye size={12} />
                      </button>
                      <button
                        id={`btn-wishlist-tocart-${item.product.id}`}
                        onClick={() => handleMoveToCart(item)}
                        disabled={item.product.stock <= 0}
                        className={`py-1.5 px-3 rounded-lg text-[10px] font-sans uppercase tracking-wider font-semibold transition flex items-center gap-1 ${
                          item.product.stock <= 0
                            ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                            : 'bg-onion-pink text-white hover:bg-rose-gold'
                        }`}
                      >
                        <ShoppingBag size={10} />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#FAF7F2]/45 border-t border-rose-gold/10 text-center">
          <p className="text-[11px] text-gray-400 font-medium">
            Save items to purchase them later via WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}
