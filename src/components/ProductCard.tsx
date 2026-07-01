import React from 'react';
import { Product, STORE_DETAILS } from '../types';
import { Heart, MessageCircle, Eye, AlertCircle } from 'lucide-react';

interface ProductCardProps {
  key?: string;
  product: Product;
  onViewDetails: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
}

export default function ProductCard({
  product,
  onViewDetails,
  onToggleWishlist,
  isWishlisted
}: ProductCardProps) {
  const { name, mrp, sellingPrice, discount, stock, images, category, subCategory } = product;
  const isOutOfStock = stock <= 0;
  
  // Primary image fallback
  const displayImage = images && images.length > 0 
    ? images[0] 
    : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600';

  // Handle WhatsApp Ordering from card (using default/first size if present)
  const handleWhatsAppOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    const sizeText = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size';
    const message = `Hi Zara Collections,

I'm interested in this product.

Product: ${name} (${subCategory})

Price: ₹${sellingPrice}

Size: ${sizeText}

Is it available?`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      onClick={() => onViewDetails(product)}
      className="group glass-effect rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full relative cursor-pointer"
    >
      {/* Wishlist Button */}
      <button
        id={`btn-wishlist-${product.id}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product);
        }}
        className={`absolute top-4 right-4 z-20 p-2.5 rounded-full shadow-md backdrop-blur-md transition-all ${
          isWishlisted 
            ? 'bg-onion-pink text-white' 
            : 'bg-white/45 hover:bg-white text-onion-pink/60 hover:text-onion-pink border border-white/40'
        }`}
        title="Add to Wishlist"
      >
        <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
      </button>

      {/* Product Image and Badges */}
      <div className="relative aspect-3/4 overflow-hidden bg-[#FAF7F2]/50">
        <img
          src={displayImage}
          alt={name}
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discount > 0 && !isOutOfStock && (
          <span id={`discount-badge-${product.id}`} className="absolute top-4 left-4 z-10 bg-rose-gold text-white text-[10px] uppercase tracking-wider font-bold py-1 px-2.5 rounded-full shadow-xs">
            {discount}% OFF
          </span>
        )}

        {/* New Arrival Tag */}
        {product.isNewArrival && !isOutOfStock && (
          <span id={`new-badge-${product.id}`} className="absolute top-11 left-4 z-10 bg-onion-pink text-white text-[9px] uppercase tracking-widest font-bold py-1 px-2.5 rounded-full shadow-xs">
            NEW
          </span>
        )}

        {/* Out Of Stock Overlay */}
        {isOutOfStock && (
          <div id={`out-of-stock-overlay-${product.id}`} className="absolute inset-0 bg-black/30 backdrop-blur-xs flex items-center justify-center z-10">
            <span id={`out-of-stock-badge-${product.id}`} className="bg-red-600 text-white font-sans text-xs uppercase tracking-widest font-bold px-4 py-2 rounded-full shadow-md flex items-center gap-1">
              <AlertCircle size={14} />
              OUT OF STOCK
            </span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          {/* Subcategory Label */}
          <span className="text-[10px] tracking-widest uppercase font-bold text-rose-gold">
            {category} • {subCategory}
          </span>
          {/* Product Name */}
          <h3 className="luxury-serif font-light italic text-[#2D2D2D] text-lg line-clamp-1 group-hover:text-onion-pink transition-colors">
            {name}
          </h3>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-2.5 pt-0.5">
            <span className="font-sans font-bold text-[#2D2D2D] text-lg">
              ₹{sellingPrice}
            </span>
            {mrp > sellingPrice && (
              <span className="font-sans text-gray-400 text-xs line-through">
                ₹{mrp}
              </span>
            )}
            {discount > 0 && (
              <span className="text-[11px] font-semibold text-rose-gold">
                ({discount}% off)
              </span>
            )}
          </div>

          {/* Stock Level Warning (If low) */}
          {stock > 0 && stock <= 3 && (
            <p id={`low-stock-alert-${product.id}`} className="text-[11px] text-orange-600 font-semibold">
              Only {stock} items left in stock!
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-4">
          <button
            id={`btn-view-${product.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(product);
            }}
            className="flex-1 bg-white/45 border border-rose-gold/20 hover:border-rose-gold/60 text-[#2D2D2D] font-sans font-medium text-[11px] uppercase tracking-wider py-2.5 px-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5"
          >
            <Eye size={13} />
            <span>Details</span>
          </button>
          <button
            id={`btn-wa-${product.id}`}
            onClick={handleWhatsAppOrder}
            disabled={isOutOfStock}
            className={`flex-1 font-sans font-medium text-[11px] uppercase tracking-wider py-2.5 px-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-300 border border-transparent cursor-not-allowed'
                : 'bg-[#25D366] hover:bg-[#20ba56] text-white shadow-xs hover:shadow-md'
            }`}
          >
            <MessageCircle size={13} fill="currentColor" className={isOutOfStock ? 'opacity-35' : ''} />
            <span>Order</span>
          </button>
        </div>
      </div>
    </div>
  );
}
