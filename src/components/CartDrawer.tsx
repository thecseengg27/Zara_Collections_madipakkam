import React from 'react';
import { CartItem, STORE_DETAILS } from '../types';
import { X, ShoppingBag, Plus, Minus, Trash2, MessageCircle, Truck } from 'lucide-react';

interface CartDrawerProps {
  cartItems: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: string, quantity: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
}

export default function CartDrawer({
  cartItems,
  onClose,
  onUpdateQuantity,
  onRemoveItem
}: CartDrawerProps) {
  
  const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.sellingPrice * item.quantity, 0);

  const handleWhatsAppCheckout = () => {
    if (cartItems.length === 0) return;

    let itemsMessage = '';
    cartItems.forEach((item, index) => {
      itemsMessage += `${index + 1}. ${item.product.name}
   - Size: ${item.selectedSize}
   - Quantity: ${item.quantity}
   - Price: ₹${item.product.sellingPrice} each\n\n`;
    });

    const message = `Hi Zara Collections,

I would like to place an order for the following items from your online boutique:

${itemsMessage}Total Items: ${totalQuantity}
Estimated Subtotal: ₹${subtotal}

Delivery Address: (Madipakkam / Custom)

Are these items currently available in stock? Please confirm.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div id="cart-drawer-container" className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      {/* Backdrop Click to Close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Slide-out Panel */}
      <div 
        id="cart-drawer-panel"
        className="relative w-full max-w-md h-full glass-effect shadow-2xl flex flex-col justify-between z-10 animate-slide-left"
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-rose-gold/10 flex items-center justify-between bg-[#FAF7F2]/45">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-onion-pink" />
            <h2 className="luxury-serif font-light text-[#2D2D2D] text-lg">
              Your Shopping Bag
            </h2>
            <span className="bg-onion-pink text-white text-[10px] py-0.5 px-2 rounded-full font-bold">
              {totalQuantity}
            </span>
          </div>
          <button
            id="btn-close-cart-drawer"
            onClick={onClose}
            className="p-1 rounded-full text-[#2D2D2D] hover:text-rose-gold hover:bg-rose-gold/5 transition"
            aria-label="Close Shopping Bag"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Body - Items list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div id="cart-empty-state" className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="bg-rose-gold/10 p-6 rounded-full text-rose-gold">
                <ShoppingBag size={48} />
              </div>
              <h3 className="luxury-serif text-[#2D2D2D] text-lg">Your bag is empty</h3>
              <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
                Explore our fine collections of traditional clothing, jewelry, hair accessories, and cosmetics to fill your bag!
              </p>
              <button
                id="btn-cart-start-shopping"
                onClick={onClose}
                className="bg-onion-pink text-white font-sans font-medium text-xs tracking-widest uppercase py-3 px-6 rounded-full hover:bg-rose-gold transition-all shadow-sm"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedSize}`}
                id={`cart-item-${item.product.id}-${item.selectedSize.toLowerCase()}`}
                className="bg-white/45 border border-rose-gold/15 p-4 rounded-2xl flex gap-3.5 relative shadow-xs hover:shadow-md transition"
              >
                {/* Product Image Thumbnail */}
                <div className="w-18 h-24 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                  <img
                    src={item.product.images && item.product.images.length > 0 ? item.product.images[0] : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600'}
                    alt={item.product.name}
                    className="w-full h-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Info and Quantity edit */}
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="luxury-serif text-[#2D2D2D] text-sm font-medium line-clamp-1">
                        {item.product.name}
                      </h4>
                      {/* Delete */}
                      <button
                        id={`btn-cart-remove-${item.product.id}-${item.selectedSize.toLowerCase()}`}
                        onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                        className="text-gray-400 hover:text-red-500 transition"
                        title="Remove Item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    
                    <p className="text-[10px] tracking-wide text-rose-gold font-bold uppercase">
                      Size: <span className="text-[#2D2D2D]">{item.selectedSize}</span>
                    </p>
                  </div>

                  {/* Quantity & Price row */}
                  <div className="flex items-center justify-between">
                    {/* Quantity selectors */}
                    <div className="flex items-center border border-rose-gold/20 rounded-lg overflow-hidden bg-white/55">
                      <button
                        id={`btn-cart-qty-dec-${item.product.id}-${item.selectedSize.toLowerCase()}`}
                        onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity - 1)}
                        className="p-1.5 text-[#2D2D2D] hover:bg-gray-100 transition"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-[#2D2D2D]">{item.quantity}</span>
                      <button
                        id={`btn-cart-qty-inc-${item.product.id}-${item.selectedSize.toLowerCase()}`}
                        onClick={() => {
                          if (item.quantity >= item.product.stock) {
                            alert(`Only ${item.product.stock} items currently in stock.`);
                            return;
                          }
                          onUpdateQuantity(item.product.id, item.selectedSize, item.quantity + 1);
                        }}
                        className="p-1.5 text-[#2D2D2D] hover:bg-gray-100 transition"
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    {/* Price */}
                    <span className="font-sans font-bold text-[#2D2D2D] text-sm">
                      ₹{item.product.sellingPrice * item.quantity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer (Checkout Panel) */}
        {cartItems.length > 0 && (
          <div id="cart-drawer-checkout-panel" className="p-5 border-t border-rose-gold/10 space-y-4 bg-[#FAF7F2]/65">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500 font-semibold uppercase tracking-wider">
                <span>Subtotal ({totalQuantity} items)</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="luxury-serif text-[#2D2D2D] text-base">Order Total</span>
                <span className="font-sans font-bold text-[#2D2D2D] text-xl">₹{subtotal}</span>
              </div>
            </div>

            {/* Free Delivery alert */}
            <div className="bg-rose-gold/5 rounded-xl p-3 border border-rose-gold/10 flex items-center gap-2 text-xs text-onion-pink/85 font-medium">
              <Truck size={14} className="text-rose-gold shrink-0" />
              <span>Complimentary local shipping in Chennai (Madipakkam).</span>
            </div>

            {/* WhatsApp Checkout Button */}
            <button
              id="btn-cart-whatsapp-checkout"
              onClick={handleWhatsAppCheckout}
              className="w-full bg-[#25D366] hover:bg-[#20ba56] text-white font-sans font-semibold text-xs uppercase tracking-widest py-4 px-4 rounded-xl transition shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <MessageCircle size={16} fill="currentColor" />
              <span>Checkout via WhatsApp</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
