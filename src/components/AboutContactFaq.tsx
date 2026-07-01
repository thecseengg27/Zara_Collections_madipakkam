import React, { useState } from 'react';
import { STORE_DETAILS } from '../types';
import { 
  Phone, 
  MessageCircle, 
  MapPin, 
  Instagram, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  ShieldCheck, 
  Truck, 
  RotateCcw,
  Sparkles
} from 'lucide-react';

const FAQS = [
  {
    question: "Where is Zara Collections physically located?",
    answer: "Our boutique is located in Madipakkam, Chennai. You are most welcome to visit our physical store to feel the premium quality of our fabrics, try out Kurtis, and try on our exquisite traditional jewellery first-hand."
  },
  {
    question: "How do I place an order through the website?",
    answer: "It is extremely easy! You can browse our products, click 'Details' to select your preferred size, and either click 'Order Instantly on WhatsApp' or click 'Add to Bag' to collect multiple items. Once you're done, open your Shopping Bag, review your order, and click 'Checkout via WhatsApp'. This will prepare a beautiful prefilled checkout message which you can send us instantly on WhatsApp. We will confirm stock and dispatch your order immediately."
  },
  {
    question: "What are your delivery charges and timelines?",
    answer: "We offer complimentary (FREE) home delivery for our customers living in and around Madipakkam, Sadasivam Nagar and nearby Chennai vicinities. For other areas in Chennai and across Tamil Nadu/India, we charge a very nominal courier fee. Local Chennai deliveries typically arrive within 24 hours, while outstation orders take 2-4 working days."
  },
  {
    question: "What payment options do you support?",
    answer: "We support all major secure digital payment methods including UPI (Google Pay, PhonePe, Paytm), Direct Bank Transfer, and Cash on Delivery (COD) for local orders in Madipakkam."
  },
  {
    question: "What is your return or exchange policy?",
    answer: "We strive to deliver the highest quality products. If you receive a damaged or incorrect product, we offer a hassle-free exchange. Please make an unboxing video when you receive your parcel and contact us on WhatsApp within 48 hours of delivery."
  },
  {
    question: "Do you offer custom tailoring or sizing adjustments?",
    answer: "Yes, we provide basic alterations and custom adjustments for Kurtis, Tops, and Bottom sets for in-store purchases and local deliveries. Reach out to us via WhatsApp to share your specific measurements."
  }
];

const INSTAGRAM_MOCK_FEED = [
  {
    url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=400",
    likes: "240 likes",
    caption: "Luxe Mulmul Cotton Kurtis perfect for Chennai heat! ✨ #zaracollections"
  },
  {
    url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=400",
    likes: "412 likes",
    caption: "Adorn yourself with timeless Kemp Choker sets. ❤️ #traditionaljewels"
  },
  {
    url: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=400",
    likes: "185 likes",
    caption: "Velvet Matte lipsticks that stay through your busy days. 💄"
  },
  {
    url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=400",
    likes: "320 likes",
    caption: "Classy fusion sets coming in hot. Click link to order. 🔥"
  },
  {
    url: "https://images.unsplash.com/photo-1590156221122-c8b8a4a3df51?auto=format&fit=crop&q=80&w=400",
    likes: "154 likes",
    caption: "Premium French Matte Clutches for everyday chic. 🌸"
  },
  {
    url: "https://images.unsplash.com/photo-1611085583191-a3b1a1a89db4?auto=format&fit=crop&q=80&w=400",
    likes: "296 likes",
    caption: "Stack them up! Gorgeous glass bangles ready for dispatch. ✨"
  }
];

export default function AboutContactFaq() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div id="about-contact-faq-screen" className="bg-[#FAF7F2] min-h-screen py-10 sm:py-16 space-y-16 sm:space-y-24">
      
      {/* 1. Brand Story / About Section */}
      <section id="boutique-story-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          
          {/* Visual Canvas (Overlap images) */}
          <div className="w-full lg:w-1/2 relative h-[380px] sm:h-[480px]">
            <div className="absolute inset-0 bg-rose-gold/5 rounded-3xl -rotate-2 transform scale-98" />
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800"
              alt="Zara Collections Boutique"
              className="absolute inset-0 w-full h-full object-cover rounded-3xl shadow-lg border border-rose-gold/10"
              referrerPolicy="no-referrer"
            />
            {/* Overlay mini card */}
            <div className="absolute bottom-6 -right-2 sm:-right-6 glass-effect p-5 rounded-2xl shadow-xl max-w-xs animate-fade-in z-20">
              <span className="text-[10px] tracking-widest font-bold text-rose-gold uppercase block">
                Store Location
              </span>
              <p className="text-sm font-semibold text-[#2D2D2D] mt-1">
                Madipakkam, Chennai
              </p>
              <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                Visit us today to shop exclusive premium fashion and exquisite traditional jewelry.
              </p>
            </div>
          </div>

          {/* Text Curation */}
          <div className="w-full lg:w-1/2 space-y-6">
            <div className="space-y-2">
              <span className="text-xs tracking-[0.2em] text-rose-gold uppercase font-bold flex items-center gap-1.5">
                <Sparkles size={12} />
                THE BOUTIQUE EXPERIENCE
              </span>
              <h2 className="luxury-serif font-light text-[#2D2D2D] text-3xl sm:text-4.5xl tracking-tight leading-tight">
                Zara Collections
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-sans">
              Welcome to Zara Collections, your ultimate fashion destination nestled in the heart of Madipakkam, Chennai. We curate and craft premium ethnic clothing, traditional south Indian temple jewelry, daily-wear minimal trinkets, high-gloss cosmetics, and durable chic hair accessories.
            </p>

            <p className="text-sm text-gray-500 leading-relaxed font-sans">
              Our products are chosen with a meticulous eye for premium fabrics, durable gold-coverings, safe hypoallergenic materials, and timeless trends. Whether you are dressing up for an elegant wedding, upgrading your summer Kurti collection, or choosing elegant glass bangles, we guarantee boutique craftsmanship with unmatched quality.
            </p>

            {/* Icons Grid */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 rounded-xl text-onion-pink">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Premium Quality</h4>
                  <p className="text-[11px] text-gray-500">Strict QA check</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 rounded-xl text-onion-pink">
                  <Truck size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Fast Delivery</h4>
                  <p className="text-[11px] text-gray-500">Chennai home delivery</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 rounded-xl text-onion-pink">
                  <Clock size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Always Online</h4>
                  <p className="text-[11px] text-gray-500">WhatsApp response</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 rounded-xl text-onion-pink">
                  <RotateCcw size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Easy Exchange</h4>
                  <p className="text-[11px] text-gray-500">For damaged goods</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Collapsible FAQs Section */}
      <section id="faq-accordions-section" className="bg-transparent border-y border-rose-gold/10 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs tracking-[0.2em] text-rose-gold uppercase font-bold">
              Got Questions?
            </span>
            <h2 className="luxury-serif font-light text-[#2D2D2D] text-3xl sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <div className="h-0.5 w-16 bg-rose-gold mx-auto mt-4" />
          </div>

          <div id="faq-list-grid" className="space-y-4 pt-4">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div 
                  key={index}
                  id={`faq-card-${index}`}
                  className="glass-effect border border-white/40 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
                >
                  <button
                    id={`faq-btn-trigger-${index}`}
                    onClick={() => toggleFaq(index)}
                    className="w-full p-5 text-left flex justify-between items-center gap-4 focus:outline-none"
                  >
                    <span className="luxury-serif font-medium text-[#2D2D2D] text-base sm:text-lg">
                      {faq.question}
                    </span>
                    <span className="text-rose-gold shrink-0">
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div id={`faq-answer-panel-${index}`} className="px-5 pb-5 pt-1 border-t border-rose-gold/10 animate-fade-in">
                      <p className="text-sm text-gray-600 leading-relaxed font-sans">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Instagram Grid Section */}
      <section id="instagram-mock-feed-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs tracking-[0.25em] text-rose-gold uppercase font-bold flex items-center justify-center gap-1.5">
            <Instagram size={12} />
            INSTAGRAM GALLERY
          </span>
          <h2 className="luxury-serif font-light text-[#2D2D2D] text-3xl">
            Follow @zaracollections_madipakkam
          </h2>
          <p className="text-xs text-gray-400 font-sans tracking-wide">
            Tag us to get featured in our daily stories!
          </p>
        </div>

        <div id="instagram-gallery-grid" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 pt-4">
          {INSTAGRAM_MOCK_FEED.map((feed, index) => (
            <a 
              key={index}
              href={STORE_DETAILS.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition duration-300 border border-rose-gold/10 block"
            >
              <img
                src={feed.url}
                alt={`Instagram Post ${index}`}
                className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-onion-pink/85 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-center items-center p-3 text-center">
                <span className="text-white text-[11px] font-bold tracking-wider uppercase">
                  {feed.likes}
                </span>
                <p className="text-white/80 text-[10px] leading-snug line-clamp-2 mt-1.5 px-2">
                  {feed.caption}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4. Contact Cards & Map Location */}
      <section id="contact-details-cards-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-effect rounded-3xl p-8 sm:p-12 shadow-md flex flex-col lg:flex-row gap-10 items-stretch">
          
          {/* Contact Details */}
          <div className="w-full lg:w-2/5 space-y-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs tracking-[0.2em] text-rose-gold uppercase font-bold block">
                Connect With Us
              </span>
              <h2 className="luxury-serif font-light text-[#2D2D2D] text-3xl">
                Boutique Contact Details
              </h2>
              <p className="text-sm text-gray-500 font-sans">
                We are happy to answer any questions about sizing, pricing, bulk orders or custom setups!
              </p>
            </div>

            {/* Details Column */}
            <div className="space-y-5 py-4">
              {/* Address */}
              <div className="flex gap-4">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 h-11 w-11 rounded-xl flex items-center justify-center text-onion-pink shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Our Address</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Sadasivam Nagar, Madipakkam, Chennai, Tamil Nadu 600091
                  </p>
                </div>
              </div>

              {/* Call */}
              <div className="flex gap-4">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 h-11 w-11 rounded-xl flex items-center justify-center text-onion-pink shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Phone Call</h4>
                  <a href={`tel:${STORE_DETAILS.phone}`} className="text-xs text-rose-gold hover:text-onion-pink font-semibold mt-1 block">
                    {STORE_DETAILS.phone}
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex gap-4">
                <div className="bg-[#25D366]/5 p-3 h-11 w-11 rounded-xl flex items-center justify-center text-[#25D366] shrink-0">
                  <MessageCircle size={20} fill="currentColor" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">WhatsApp chat</h4>
                  <a 
                    href={`https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}?text=${encodeURIComponent("Hi Zara Collections, I have a query about your products.")}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-xs text-[#25D366] hover:underline font-semibold mt-1 block"
                  >
                    Start Chat: {STORE_DETAILS.whatsApp}
                  </a>
                </div>
              </div>

              {/* Instagram */}
              <div className="flex gap-4">
                <div className="bg-[#FAF7F2]/45 border border-rose-gold/20 p-3 h-11 w-11 rounded-xl flex items-center justify-center text-onion-pink shrink-0">
                  <Instagram size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#2D2D2D] uppercase tracking-wider">Instagram handle</h4>
                  <a href={STORE_DETAILS.instagramUrl} target="_blank" rel="noreferrer" className="text-xs text-rose-gold hover:text-onion-pink font-semibold mt-1 block">
                    @{STORE_DETAILS.instagram}
                  </a>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-400 font-mono">
              Business Hours: Mon - Sun (10:00 AM - 9:00 PM)
            </p>
          </div>

          {/* Location Map / Decorative Container */}
          <div className="w-full lg:w-3/5 rounded-2xl overflow-hidden border border-rose-gold/20 h-[300px] sm:h-auto bg-[#F2EDE7]/40 relative flex items-center justify-center">
            {/* Real aesthetic Map Mockup with interactive launch */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-5 pointer-events-none" />
            <img
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800"
              alt="Map Background Location Chennai"
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="relative z-10 text-center p-6 glass-effect rounded-2xl shadow-lg max-w-sm mx-4 space-y-4">
              <div className="bg-onion-pink/10 p-3.5 w-14 h-14 rounded-full flex items-center justify-center text-onion-pink mx-auto">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="luxury-serif font-light text-[#2D2D2D] text-lg">Visit Our Boutique</h3>
                <p className="text-xs text-gray-600 mt-1">Madipakkam, Sadasivam Nagar, Chennai, India</p>
              </div>
              <a
                id="btn-launch-google-maps"
                href={`https://maps.google.com/?q=Zara+Collections+Madipakkam+Chennai`}
                target="_blank"
                rel="noreferrer"
                className="inline-block bg-onion-pink text-white font-sans font-medium text-[11px] uppercase tracking-widest py-2.5 px-6 rounded-full hover:bg-rose-gold transition-all"
              >
                Open in Google Maps
              </a>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
