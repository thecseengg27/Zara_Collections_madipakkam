export interface Product {
  id: string;
  name: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  discount: number; // calculated as Math.round(((mrp - sellingPrice) / mrp) * 100)
  category: 'Women' | 'Jewellery' | 'Accessories' | 'Cosmetics';
  subCategory: string;
  images: string[];
  stock: number;
  isNewArrival: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  sizes?: string[]; // e.g. ["S", "M", "L", "XL", "Free Size"]
  createdAt: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
}

export interface WishlistItem {
  id: string;
  product: Product;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export const MAIN_CATEGORIES = ['Women', 'Jewellery', 'Accessories', 'Cosmetics'] as const;

export const SUB_CATEGORIES = {
  Women: [
    'Nighties',
    'Kurti',
    'Pepplum Top',
    'Short Top',
    'Straight Pant',
    'Palazzo',
    'Leggings',
    'Dupatta',
    'Top Bottom Set',
    'Top Bottom Dupatta Set'
  ],
  Jewellery: [
    'Traditional Earrings',
    'Minimal Earrings',
    'Western Earrings',
    'Gold Imitation Earrings',
    'Chains',
    'Bracelets',
    'Rings',
    'Necklace',
    'Glass Bangles',
    'Gold Imitation Bangles',
    'Anklets',
    'Dollars'
  ],
  Accessories: [
    'Hair Clutches',
    'Covering Jewellery'
  ],
  Cosmetics: [
    'Cosmetics'
  ]
};

export const STORE_DETAILS = {
  name: 'Zara Collections',
  location: 'Madipakkam, Chennai',
  phone: '+91 7530027828',
  whatsApp: '+91 7530027828',
  instagram: 'zaracollections_madipakkam',
  instagramUrl: 'https://www.instagram.com/zaracollections_madipakkam',
  address: 'Sadasivam Nagar, Madipakkam, Chennai, Tamil Nadu 600091'
};
