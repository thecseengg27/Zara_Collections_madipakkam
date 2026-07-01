import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, Send } from 'lucide-react';
import { STORE_DETAILS } from '../types';

interface HeroProps {
  onExplore: () => void;
  onContact: () => void;
}

const HERO_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1600",
    title: "The Art of Elegance",
    subtitle: "ZARA COLLECTIONS • MADIPAKKAM",
    description: "Discover curated premium women's clothing, exquisite traditional jewelry, cosmetics and custom accessories designed for the modern connoisseur.",
    cta: "Shop Women's Wear"
  },
  {
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=1600",
    title: "Timeless Heritage Jewels",
    subtitle: "FINE IMITATION & DESIGNER JEWELLERY",
    description: "Adorn yourself with traditional kemp jhumkas, cz necklaces, designer bangles and gold-plated imitation sets crafted with stunning precision.",
    cta: "Explore Fine Jewels"
  },
  {
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=1600",
    title: "Cosmetic & Luxury Accent",
    subtitle: "BOUTIQUE EXCLUSIVES",
    description: "Complete your aesthetic with custom hair clutches, premium covering jewelry, long-lasting lip lipsticks, and beauty essentials.",
    cta: "Browse Accessories"
  }
];

export default function Hero({ onExplore, onContact }: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-scroll slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section id="hero-slider-section" className="relative w-full h-[500px] sm:h-[600px] lg:h-[680px] bg-[#FAF7F2]/40 overflow-hidden">
      {/* Slides */}
      {HERO_SLIDES.map((slide, index) => (
        <div
          key={index}
          id={`hero-slide-${index}`}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Background Image with elegant overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/95 via-[#FAF7F2]/80 to-transparent z-5" />
          <img
            src={slide.image}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover object-center transform scale-102 transition-transform duration-[6000ms]"
            referrerPolicy="no-referrer"
          />

          {/* Content */}
          <div className="absolute inset-0 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-start">
            <div className="max-w-xl space-y-4 sm:space-y-6">
              <span className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-rose-gold uppercase block animate-fade-in">
                {slide.subtitle}
              </span>
              <h1 className="luxury-serif text-4xl sm:text-5xl lg:text-6.5xl font-light text-[#2D2D2D] leading-[1.1] tracking-tight animate-slide-up">
                {slide.title.split(' ')[0]} <span className="italic font-light">{slide.title.split(' ').slice(1).join(' ')}</span>
              </h1>
              <p className="text-sm sm:text-base text-gray-600 font-sans font-normal leading-relaxed max-w-md animate-fade-in-delayed">
                {slide.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  id={`hero-btn-explore-${index}`}
                  onClick={onExplore}
                  className="bg-onion-pink hover:bg-rose-gold text-white font-sans font-medium text-xs sm:text-sm tracking-widest uppercase py-3.5 px-6 sm:px-8 rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <ShoppingBag size={16} />
                  <span>{slide.cta}</span>
                </button>
                <button
                  id={`hero-btn-whatsapp-${index}`}
                  onClick={() => {
                    const message = encodeURIComponent(`Hi Zara Collections, I'm visiting your website and want to ask about custom fittings/new arrivals.`);
                    window.open(`https://wa.me/${STORE_DETAILS.whatsApp.replace(/\s+/g, '')}?text=${message}`, '_blank');
                  }}
                  className="border border-[#2D2D2D] text-[#2D2D2D] hover:bg-[#2D2D2D] hover:text-white font-sans font-medium text-xs sm:text-sm tracking-widest uppercase py-3.5 px-6 sm:px-8 rounded-full transition-all flex items-center gap-2"
                >
                  <Send size={15} />
                  <span>WhatsApp Chat</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Slide Navigation Buttons */}
      <button
        id="hero-btn-prev"
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full glass-effect text-onion-pink hover:text-rose-gold transition-all shadow-xs"
        aria-label="Previous Slide"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        id="hero-btn-next"
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full glass-effect text-onion-pink hover:text-rose-gold transition-all shadow-xs"
        aria-label="Next Slide"
      >
        <ChevronRight size={18} />
      </button>

      {/* Slide Indicators */}
      <div id="hero-slide-indicators" className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2.5">
        {HERO_SLIDES.map((_, index) => (
          <button
            key={index}
            id={`indicator-dot-${index}`}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentSlide ? 'w-8 bg-onion-pink' : 'w-2 bg-onion-pink/30 hover:bg-onion-pink/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
