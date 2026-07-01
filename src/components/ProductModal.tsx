import React, { useState } from 'react';
import { Product, STORE_DETAILS } from '../types';
import { X, Heart, MessageCircle, ShoppingBag, ChevronLeft, ChevronRight, Check, AlertTriangle } from 'lucide-react';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  isInCart: boolean;
}

export default function ProductModal({
  product,
  onClose,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  isInCart
}: ProductModalProps) {
  const { name, mrp, sellingPrice, discount, stock, images, description, category, subCategory, sizes = [] } = product;
  const isOutOfStock = stock <= 0;
  
  // Image sliding state
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  
  // Size selection state
  const sizeList = sizes.length > 0 ? sizes : ['Free Size'];
  const [selectedSize, setSelectedSize] = useState(sizeList[0]);

  const handleNextImage = () => {
    if (!images || images.length <= 1) return;
    setActiveImgIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = () => {
    if (!images || images.length <= 1) return;
    setActiveImgIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleAddToCartClick = () => {
    if (isOutOfStock) return;
    onAddToCart(product, selectedSize);
  };

  const handleWhatsAppOrder = () => {
    if (isOutOfStock) return;
    
    const message = `Hi Zara Collections,

I'm interested in this product.

Product: ${name} (${subCategory})

Price: ₹${sellingPrice}

Size: ${selectedSize}

Is it available?`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div id="product-modal-container" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Background click to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Content Card */}
      <div 
        id="product-modal-card"
        className="relative glass-effect w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row z-10 max-h-[90vh] md:max-h-[85vh] animate-slide-up"
      >
        {/* Close Button */}
        <button
          id="btn-close-modal"
          onClick={onClose}
          className="absolute top-4 right-4 z-35 p-2 rounded-full bg-white/85 hover:bg-white text-onion-pink hover:text-rose-gold shadow-md transition-all focus:outline-none"
          aria-label="Close Modal"
        >
          <X size={20} />
        </button>

        {/* Left Side: Images Section */}
        <div className="w-full md:w-1/2 bg-[#FAF7F2]/45 relative flex flex-col justify-between p-4 md:p-6 border-b md:border-b-0 md:border-r border-rose-gold/10 overflow-y-auto">
          {/* Main Display Image */}
          <div className="relative aspect-3/4 w-full rounded-2xl overflow-hidden shadow-xs bg-[#FAF7F2]/40 flex-1 flex items-center justify-center">
            <img
              src={images && images.length > 0 ? images[activeImgIndex] : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600'}
              alt={name}
              className="max-h-full w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />

            {/* Slide Arrows */}
            {images && images.length > 1 && (
              <>
                <button
                  id="btn-modal-prev-image"
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-onion-pink shadow-xs transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  id="btn-modal-next-image"
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-onion-pink shadow-xs transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            {/* Image Slider Counter */}
            {images && images.length > 1 && (
              <span className="absolute bottom-3 right-3 text-[10px] font-mono tracking-widest bg-onion-pink/80 text-white px-2 py-1 rounded-md">
                {activeImgIndex + 1} / {images.length}
              </span>
            )}
          </div>

          {/* Thumbnail Selection Strip */}
          {images && images.length > 1 && (
            <div className="flex items-center gap-2 mt-4 overflow-x-auto py-1 justify-center">
              {images.map((img, index) => (
                <button
                  key={index}
                  id={`btn-modal-thumb-${index}`}
                  onClick={() => setActiveImgIndex(index)}
                  className={`w-14 h-18 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    index === activeImgIndex ? 'border-onion-pink scale-102 shadow-xs' : 'border-transparent opacity-65'
                  }`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover object-top" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Information Panel */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto h-[50vh] md:h-auto">
          <div className="space-y-6">
            {/* Category / Sub-category badge */}
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-widest font-semibold uppercase text-rose-gold font-sans">
                {category} • {subCategory}
              </span>
              
              {/* stock status */}
              {isOutOfStock ? (
                <span className="text-xs font-bold text-red-600 bg-red-50 py-1 px-3 rounded-full flex items-center gap-1 border border-red-100">
                  <AlertTriangle size={12} />
                  Out of Stock
                </span>
              ) : (
                <span className="text-xs font-semibold text-green-700 bg-green-50 py-1 px-3 rounded-full border border-green-100">
                  {stock <= 3 ? `Only ${stock} Left!` : 'In Stock'}
                </span>
              )}
            </div>

            {/* Name */}
            <div>
              <h2 className="luxury-serif font-light text-[#2D2D2D] text-2xl leading-tight">
                {name}
              </h2>
            </div>

            {/* Pricing Section */}
            <div className="bg-[#FAF7F2]/55 p-4 rounded-2xl flex items-baseline gap-4 border border-rose-gold/10">
              <span className="font-sans font-bold text-[#2D2D2D] text-2xl">
                ₹{sellingPrice}
              </span>
              {mrp > sellingPrice && (
                <span className="font-sans text-gray-400 text-sm line-through">
                  ₹{mrp}
                </span>
              )}
              {discount > 0 && (
                <span className="text-sm font-bold text-rose-gold uppercase tracking-wide">
                  {discount}% DISCOUNT SAVING
                </span>
              )}
            </div>

            {/* Product Description */}
            <div className="space-y-1.5">
              <h4 className="text-[11px] uppercase tracking-widest font-bold text-[#2D2D2D]/50">
                The Details
              </h4>
              <p className="text-sm text-gray-600 leading-relaxed font-sans">
                {description || "No product description available."}
              </p>
            </div>

            {/* Size Selector */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <h4 className="text-[11px] uppercase tracking-widest font-bold text-[#2D2D2D]/50">
                  Select Size
                </h4>
                <span className="text-xs text-rose-gold font-medium">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizeList.map((size) => (
                  <button
                    key={size}
                    id={`btn-size-select-${size.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setSelectedSize(size)}
                    disabled={isOutOfStock}
                    className={`h-10 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all border ${
                      selectedSize === size
                        ? 'bg-onion-pink border-onion-pink text-white shadow-xs'
                        : isOutOfStock
                        ? 'border-transparent bg-gray-100 text-gray-300 cursor-not-allowed'
                        : 'border-rose-gold/20 bg-white/45 text-[#2D2D2D] hover:border-rose-gold/50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Call to Actions Panel */}
          <div className="space-y-3 pt-6 border-t border-rose-gold/10 mt-6">
            <div className="flex items-center gap-3">
              {/* Add to Cart button */}
              <button
                id="btn-modal-add-to-cart"
                onClick={handleAddToCartClick}
                disabled={isOutOfStock}
                className={`flex-1 font-sans font-medium text-xs uppercase tracking-widest py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  isOutOfStock
                    ? 'bg-gray-100 text-gray-300 cursor-not-allowed border border-transparent'
                    : isInCart
                    ? 'bg-rose-gold text-white shadow-xs'
                    : 'bg-onion-pink hover:bg-rose-gold text-white shadow-md hover:shadow-lg'
                }`}
              >
                {isInCart ? <Check size={16} /> : <ShoppingBag size={16} />}
                <span>{isInCart ? 'In Bag (Add More)' : 'Add to Bag'}</span>
              </button>

              {/* Wishlist Icon */}
              <button
                id="btn-modal-wishlist"
                onClick={() => onToggleWishlist(product)}
                className={`p-3.5 rounded-xl border transition-all ${
                  isWishlisted
                    ? 'bg-rose-gold/10 border-rose-gold text-rose-gold'
                    : 'border-rose-gold/20 text-[#2D2D2D]/60 hover:text-[#2D2D2D] hover:border-rose-gold/50'
                }`}
                title="Add to Wishlist"
              >
                <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Direct WhatsApp purchase button */}
            <button
              id="btn-modal-order-whatsapp"
              onClick={handleWhatsAppOrder}
              disabled={isOutOfStock}
              className={`w-full font-sans font-medium text-xs uppercase tracking-widest py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 ${
                isOutOfStock
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed border border-transparent'
                  : 'bg-[#25D366] hover:bg-[#20ba56] text-white shadow-md hover:shadow-lg'
              }`}
            >
              <MessageCircle size={16} fill="currentColor" />
              <span>Order Instantly on WhatsApp</span>
            </button>

            {/* Location disclaimer */}
            <p className="text-[10px] text-center text-gray-400 font-medium">
              Free delivery in and around Sadasivam Nagar & Madipakkam, Chennai.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
