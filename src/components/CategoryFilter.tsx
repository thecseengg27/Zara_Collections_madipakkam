import React from 'react';
import { MAIN_CATEGORIES, SUB_CATEGORIES } from '../types';
import { Sparkles, ShoppingBag, Gem, Scissors, Sparkle } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string | null;
  selectedSubCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onSelectSubCategory: (subCategory: string | null) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Women: <ShoppingBag size={18} />,
  Jewellery: <Gem size={18} />,
  Accessories: <Scissors size={18} />,
  Cosmetics: <Sparkle size={18} />
};

export default function CategoryFilter({
  selectedCategory,
  selectedSubCategory,
  onSelectCategory,
  onSelectSubCategory
}: CategoryFilterProps) {
  
  const handleMainCategoryClick = (cat: string | null) => {
    onSelectCategory(cat);
    onSelectSubCategory(null); // Reset sub-category on main change
  };

  const getSubcategories = () => {
    if (!selectedCategory) return [];
    return SUB_CATEGORIES[selectedCategory as keyof typeof SUB_CATEGORIES] || [];
  };

  const activeSubcategories = getSubcategories();

  return (
    <div id="category-filter-section" className="w-full py-6 border-b border-rose-gold/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Main Categories Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] tracking-[0.2em] text-rose-gold uppercase font-bold flex items-center gap-1">
              <Sparkles size={10} />
              Boutique Curations
            </span>
            <h2 className="luxury-serif text-2xl font-light text-[#2D2D2D]">
              Browse Collections
            </h2>
          </div>

          <div id="main-categories-tabs" className="flex items-center overflow-x-auto gap-2.5 pb-2 md:pb-0 scrollbar-none">
            <button
              id="category-tab-all"
              onClick={() => handleMainCategoryClick(null)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-widest whitespace-nowrap transition-all duration-300 ${
                selectedCategory === null
                  ? 'bg-onion-pink text-white shadow-sm'
                  : 'glass-effect text-[#2D2D2D] hover:bg-white/60'
              }`}
            >
              All Products
            </button>
            {MAIN_CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`category-tab-${cat.toLowerCase()}`}
                onClick={() => handleMainCategoryClick(cat)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-widest whitespace-nowrap transition-all duration-300 flex items-center gap-2 ${
                  selectedCategory === cat
                    ? 'bg-onion-pink text-white shadow-sm'
                    : 'glass-effect text-[#2D2D2D] hover:bg-white/60'
                }`}
              >
                {CATEGORY_ICONS[cat]}
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Subcategories Row - Conditional */}
        {selectedCategory && activeSubcategories.length > 0 && (
          <div id="subcategories-panel" className="pt-2 animate-fade-in border-t border-rose-gold/10">
            <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
              <span className="text-[10px] tracking-wider uppercase font-bold text-onion-pink/60 mr-2 shrink-0">
                Subcategory:
              </span>
              <button
                id="subcategory-tab-all"
                onClick={() => onSelectSubCategory(null)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedSubCategory === null
                    ? 'bg-rose-gold text-white font-semibold shadow-xs'
                    : 'glass-effect text-[#2D2D2D]/85 hover:border-rose-gold/30'
                }`}
              >
                All {selectedCategory}
              </button>
              {activeSubcategories.map((sub) => (
                <button
                  key={sub}
                  id={`subcategory-tab-${sub.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => onSelectSubCategory(sub)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    selectedSubCategory === sub
                      ? 'bg-rose-gold text-white font-semibold shadow-xs'
                      : 'glass-effect text-[#2D2D2D]/85 hover:border-rose-gold/30'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
