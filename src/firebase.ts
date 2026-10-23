import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  query, 
  where, 
  orderBy,
  limit
} from 'firebase/firestore';
import { Product } from './types';

const firebaseConfig = {
  apiKey: "AIzaSyDdCGSxe0XMUspaeE-J_wbUb1y4u5Qc20o",
  authDomain: "weighty-sprite-gcf5x.firebaseapp.com",
  projectId: "weighty-sprite-gcf5x",
  storageBucket: "weighty-sprite-gcf5x.firebasestorage.app",
  messagingSenderId: "512079807222",
  appId: "1:512079807222:web:c46b5a770a78535a4562d7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore with the custom database ID from config
export const db = getFirestore(app, "ai-studio-d9a1be8e-6048-4ed5-8149-31a9c0fe4e15");

// Collection reference
const PRODUCTS_COLLECTION = 'products';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Helper to get/set local products backup
export function getLocalProducts(): Product[] {
  try {
    const data = localStorage.getItem('zaracollections_local_products_v2');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to parse local products, returning empty list:", e);
    return [];
  }
}

export function saveLocalProducts(products: Product[]) {
  try {
    localStorage.setItem('zaracollections_local_products_v2', JSON.stringify(products));
  } catch (e) {
    console.error("Failed to save local products to storage:", e);
  }
}

// Service functions for Firestore

export async function syncLocalProductsToCloud(): Promise<{ syncedCount: number; errors: number }> {
  try {
    const localProducts = getLocalProducts();
    if (!localProducts || localProducts.length === 0) {
      return { syncedCount: 0, errors: 0 };
    }

    // Fetch existing product IDs & names from Firestore
    const existingSnap = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const existingItems: { id: string; name: string }[] = [];
    existingSnap.forEach(d => {
      existingItems.push({ id: d.id, name: (d.data().name || '').trim().toLowerCase() });
    });

    // Find any local items that are custom user products not yet in Firestore
    const itemsToUpload = localProducts.filter(p => {
      // Skip pure demo items if any
      if (p.id && p.id.startsWith('demo-')) return false;
      const alreadyInDb = existingItems.some(
        dbItem => dbItem.id === p.id || dbItem.name === p.name.trim().toLowerCase()
      );
      return !alreadyInDb;
    });

    if (itemsToUpload.length === 0) {
      return { syncedCount: 0, errors: 0 };
    }

    console.info(`[Sync] Uploading ${itemsToUpload.length} local products to Firestore cloud database...`);
    let syncedCount = 0;
    let errors = 0;
    const updatedLocal = [...localProducts];

    for (const prod of itemsToUpload) {
      const discount = Math.round(((prod.mrp - prod.sellingPrice) / prod.mrp) * 100);
      const newProduct = {
        name: prod.name,
        category: prod.category,
        subCategory: prod.subCategory,
        description: prod.description,
        mrp: Number(prod.mrp),
        sellingPrice: Number(prod.sellingPrice),
        stock: Number(prod.stock),
        isNewArrival: !!prod.isNewArrival,
        isFeatured: !!prod.isFeatured,
        isPublished: prod.isPublished !== false,
        sizes: prod.sizes || [],
        images: prod.images || [],
        discount,
        createdAt: prod.createdAt || Date.now()
      };

      try {
        const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), newProduct);
        syncedCount++;
        // Replace temporary local ID with real Firestore doc ID
        const idx = updatedLocal.findIndex(p => p.id === prod.id);
        if (idx > -1) {
          updatedLocal[idx] = { ...updatedLocal[idx], id: docRef.id };
        }
      } catch (err) {
        errors++;
        console.error(`[Sync] Failed to upload product "${prod.name}" to cloud:`, err);
      }
    }

    if (syncedCount > 0) {
      saveLocalProducts(updatedLocal);
      console.info(`[Sync] Successfully synced ${syncedCount} products to cloud!`);
    }
    return { syncedCount, errors };
  } catch (err) {
    console.error("syncLocalProductsToCloud error:", err);
    return { syncedCount: 0, errors: 1 };
  }
}

export async function getProductsFromDB(): Promise<Product[]> {
  try {
    // 1. Auto-upload any local products to cloud database first
    try {
      await syncLocalProductsToCloud();
    } catch (syncErr) {
      console.warn("Auto-sync background check notice:", syncErr);
    }

    // 2. Fetch all products from cloud Firestore
    const querySnapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const products: Product[] = [];
    querySnapshot.forEach((docSnap) => {
      const data: any = docSnap.data();
      products.push({
        id: docSnap.id,
        name: data.name,
        description: data.description,
        mrp: data.mrp,
        sellingPrice: data.sellingPrice,
        discount: data.discount || Math.round(((data.mrp - data.sellingPrice) / data.mrp) * 100),
        category: data.category,
        subCategory: data.subCategory,
        images: data.images || [],
        stock: data.stock,
        isNewArrival: !!data.isNewArrival,
        isFeatured: !!data.isFeatured,
        isPublished: data.isPublished !== false,
        sizes: data.sizes || [],
        createdAt: data.createdAt || Date.now()
      });
    });

    const sorted = products.sort((a, b) => b.createdAt - a.createdAt);

    if (sorted.length > 0) {
      // Save freshest cloud copy to local cache
      saveLocalProducts(sorted);
      return sorted;
    }

    // Fallback: If Firestore returned 0 items, check local cache
    const local = getLocalProducts();
    if (local.length > 0) {
      return local;
    }
    return [];
  } catch (error) {
    console.warn("Firestore fetch failed, returning localStorage cache fallback:", error);
    const local = getLocalProducts();
    if (local.length > 0) {
      return local;
    }
    return [];
  }
}

export async function addProductToDB(product: Omit<Product, 'id' | 'discount' | 'createdAt'>): Promise<string> {
  const discount = Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100);
  const newProduct = {
    ...product,
    discount,
    createdAt: Date.now(),
    isPublished: product.isPublished !== undefined ? product.isPublished : true
  };

  const addToLocal = (p: Product) => {
    const local = getLocalProducts();
    saveLocalProducts([p, ...local.filter(x => x.id !== p.id)]);
  };

  try {
    // Write directly to cloud Firestore database so all phones and shared links see it immediately!
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), newProduct);
    const fullProduct: Product = {
      ...newProduct,
      id: docRef.id
    };
    addToLocal(fullProduct);
    console.info(`[Cloud Storage] Product "${product.name}" saved to Firestore database ID: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.warn("Direct cloud write failed, storing in offline cache for subsequent sync:", error);
    const mockId = `local-${Math.random().toString(36).substr(2, 9)}`;
    const fullProduct: Product = {
      ...newProduct,
      id: mockId
    };
    addToLocal(fullProduct);
    return mockId;
  }
}

export async function updateProductInDB(id: string, product: Partial<Product>): Promise<void> {
  const updateLocal = () => {
    const local = getLocalProducts();
    const updated = local.map(p => {
      if (p.id === id) {
        const disc = (product.mrp !== undefined && product.sellingPrice !== undefined) 
          ? Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100) 
          : (product.mrp !== undefined) 
            ? Math.round(((product.mrp - p.sellingPrice) / product.mrp) * 100)
            : (product.sellingPrice !== undefined)
              ? Math.round(((p.mrp - product.sellingPrice) / p.mrp) * 100)
              : p.discount;
        return { ...p, ...product, discount: disc };
      }
      return p;
    });
    saveLocalProducts(updated);
  };

  updateLocal();

  // If this item was previously unsynced (local- or demo-), upload it as a new document to Firestore
  if (id.startsWith('local-') || id.startsWith('demo-')) {
    const local = getLocalProducts();
    const item = local.find(p => p.id === id);
    if (item) {
      try {
        const discount = Math.round(((item.mrp - item.sellingPrice) / item.mrp) * 100);
        const toSave = {
          name: item.name,
          category: item.category,
          subCategory: item.subCategory,
          description: item.description,
          mrp: Number(item.mrp),
          sellingPrice: Number(item.sellingPrice),
          stock: Number(item.stock),
          isNewArrival: !!item.isNewArrival,
          isFeatured: !!item.isFeatured,
          isPublished: item.isPublished !== false,
          sizes: item.sizes || [],
          images: item.images || [],
          discount,
          createdAt: item.createdAt || Date.now()
        };
        const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), toSave);
        const updated = local.map(p => p.id === id ? { ...p, id: docRef.id } : p);
        saveLocalProducts(updated);
      } catch (e) {
        console.warn("Could not save local item to Firestore during update:", e);
      }
    }
    return;
  }

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const updatedData: any = { ...product };
    
    if (product.mrp !== undefined || product.sellingPrice !== undefined) {
      const local = getLocalProducts();
      const orig = local.find(p => p.id === id);
      const mrp = product.mrp !== undefined ? product.mrp : (orig ? orig.mrp : 0);
      const sp = product.sellingPrice !== undefined ? product.sellingPrice : (orig ? orig.sellingPrice : 0);
      if (mrp > 0) {
        updatedData.discount = Math.round(((mrp - sp) / mrp) * 100);
      }
    }

    await updateDoc(docRef, updatedData);
  } catch (error) {
    console.warn("Firestore update failed, changes retained in local cache:", error);
  }
}

export async function deleteProductFromDB(id: string): Promise<void> {
  const removeFromLocal = () => {
    const local = getLocalProducts();
    const filtered = local.filter(p => p.id !== id);
    saveLocalProducts(filtered);
  };

  removeFromLocal();

  if (id.startsWith('local-') || id.startsWith('demo-')) {
    return;
  }

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    await deleteDoc(docRef);
    console.info(`[Cloud Storage] Product ${id} deleted from Firestore`);
  } catch (error) {
    console.warn("Firestore delete failed:", error);
  }
}

// Function to seed Firestore with 30 gorgeous demo products
export async function seedDemoProductsIfEmpty(): Promise<Product[]> {
  try {
    const existing = await getProductsFromDB();
    if (existing.length > 0) {
      return existing; // already seeded
    }
    
    const demoProducts: Omit<Product, 'id' | 'discount' | 'createdAt' | 'isPublished'>[] = [
      // CATEGORY: Women (10 products)
      {
        name: "Premium Mulmul Cotton Kurti",
        description: "Elegant floral print mulmul cotton Kurti, perfect for warm summers in Chennai. Features intricate hand-woven thread details on the neck and sleeves. Breathable, premium craftsmanship.",
        mrp: 1499,
        sellingPrice: 699,
        category: "Women",
        subCategory: "Kurti",
        images: [
          "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600",
          "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 12,
        isNewArrival: true,
        isFeatured: true,
        sizes: ["S", "M", "L", "XL", "XXL"]
      },
      {
        name: "Luxe Rayon Pepplum Top",
        description: "Flirty and lightweight pepplum top in high-grade premium rayon. Embellished with delicate hand embroidery and custom cinched waist drawstring with rose gold tassels.",
        mrp: 999,
        sellingPrice: 449,
        category: "Women",
        subCategory: "Pepplum Top",
        images: [
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600",
          "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 8,
        isNewArrival: true,
        isFeatured: false,
        sizes: ["M", "L", "XL"]
      },
      {
        name: "Pure Cotton Nightie Cozywear",
        description: "Supremely cozy, high-quality 100% pure cotton nightgown designed for ultimate comfort. Floral prints that resist fading over multiple washes. Full length with convenient pocket.",
        mrp: 899,
        sellingPrice: 399,
        category: "Women",
        subCategory: "Nighties",
        images: [
          "https://images.unsplash.com/photo-1562572159-4ebcd318f4dd?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 15,
        isNewArrival: false,
        isFeatured: true,
        sizes: ["Free Size"]
      },
      {
        name: "Casual Short Kurta Top",
        description: "Classic linen short top with subtle vertical self-stripes. Pairs beautifully with straight pants or denim. Minimalist wooden buttons line the high-collar neck.",
        mrp: 799,
        sellingPrice: 349,
        category: "Women",
        subCategory: "Short Top",
        images: [
          "https://images.unsplash.com/photo-1609357518652-6cf0416f0cbe?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 5,
        isNewArrival: false,
        isFeatured: false,
        sizes: ["S", "M", "L", "XL"]
      },
      {
        name: "Anarkali Kurti & Straight Pant Set",
        description: "Stunning 2-piece outfit featuring a floral print Anarkali Kurti and solid matching straight-fit pants with gold lace detailing. Elegant festive look.",
        mrp: 2499,
        sellingPrice: 1199,
        category: "Women",
        subCategory: "Top Bottom Set",
        images: [
          "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=600",
          "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 10,
        isNewArrival: true,
        isFeatured: true,
        sizes: ["M", "L", "XL", "XXL"]
      },
      {
        name: "Luxury Silk Kurti Pant & Dupatta Set",
        description: "Premium boutique 3-piece set: luxurious banarasi chanderi silk Kurti with intricate zari-work, matched with ankle-length straight pants and a stunning organza sequence dupatta.",
        mrp: 3999,
        sellingPrice: 1899,
        category: "Women",
        subCategory: "Top Bottom Dupatta Set",
        images: [
          "https://images.unsplash.com/photo-1610030470352-1678248bfb32?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 4,
        isNewArrival: true,
        isFeatured: true,
        sizes: ["M", "L", "XL"]
      },
      {
        name: "Linen-Cotton Straight Pants",
        description: "Ultra-breathable premium linen-cotton mix straight-fit pants. Features an elasticated back waistband, side pockets, and classy side slit at the ankles.",
        mrp: 999,
        sellingPrice: 499,
        category: "Women",
        subCategory: "Straight Pant",
        images: [
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 20,
        isNewArrival: false,
        isFeatured: false,
        sizes: ["M", "L", "XL", "XXL"]
      },
      {
        name: "Premium Flared Rayon Palazzo",
        description: "Super comfortable flared palazzo crafted in dense heavy-weight rayon. Flowy silhouette that gives a gorgeous aesthetic while ensuring daily comfort.",
        mrp: 899,
        sellingPrice: 399,
        category: "Women",
        subCategory: "Palazzo",
        images: [
          "https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 18,
        isNewArrival: false,
        isFeatured: false,
        sizes: ["Free Size"]
      },
      {
        name: "Four-Way Stretch Cotton Leggings",
        description: "Premium cotton-lycra blend leggings with perfect 4-way stretch. Breathable, anti-pilling, and rich color dye that does not bleed. Fully comfortable ankle length.",
        mrp: 499,
        sellingPrice: 249,
        category: "Women",
        subCategory: "Leggings",
        images: [
          "https://images.unsplash.com/photo-1506152983158-b4a74a01c721?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 25,
        isNewArrival: false,
        isFeatured: false,
        sizes: ["L", "XL", "Free Size"]
      },
      {
        name: "Pure Organza Floral Dupatta",
        description: "Delicate, premium organza dupatta with printed vintage floral vines and scalloped border lace. Drapes gorgeously and adds absolute luxury to any basic kurti.",
        mrp: 999,
        sellingPrice: 349,
        category: "Women",
        subCategory: "Dupatta",
        images: [
          "https://images.unsplash.com/photo-1583391265517-35bbadd01209?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 0, // Out of Stock demo
        isNewArrival: false,
        isFeatured: false,
        sizes: ["One Size"]
      },

      // CATEGORY: Jewellery (12 products)
      {
        name: "Kundan Heritage Choker Necklace Set",
        description: "Traditional luxury Kundan necklace with dangling fresh-water pearls. Paired with beautiful matching heavy heritage earrings. Features a flexible adjustable back string thread.",
        mrp: 2999,
        sellingPrice: 1299,
        category: "Jewellery",
        subCategory: "Necklace",
        images: [
          "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
          "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 5,
        isNewArrival: true,
        isFeatured: true
      },
      {
        name: "Kemp Stone Traditional Jhumkas",
        description: "Breathtaking south Indian traditional Kemp stone jhumkas in premium matte gold polish. Intricate peacock carvings and tiny bead hangings.",
        mrp: 1199,
        sellingPrice: 499,
        category: "Jewellery",
        subCategory: "Traditional Earrings",
        images: [
          "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 12,
        isNewArrival: true,
        isFeatured: true
      },
      {
        name: "Delicate Rose Gold Studs",
        description: "Minimalist everyday earrings with AAA grade high-sparkle cubic zirconia crystals. Premium rose gold plating that is nickel-free and hypoallergenic.",
        mrp: 699,
        sellingPrice: 299,
        category: "Jewellery",
        subCategory: "Minimal Earrings",
        images: [
          "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 20,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "Geometric Western Statement Hoops",
        description: "Sleek contemporary hexagonal wire hoop earrings in premium quality polished gold. Light-weight and adds immediate chic to casual outfits.",
        mrp: 599,
        sellingPrice: 249,
        category: "Jewellery",
        subCategory: "Western Earrings",
        images: [
          "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 15,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "One-Gram Gold Polish Chandelier Earrings",
        description: "High-quality one-gram gold imitation traditional chandelier earrings with beautiful multi-layered chains and filigree work.",
        mrp: 1499,
        sellingPrice: 599,
        category: "Jewellery",
        subCategory: "Gold Imitation Earrings",
        images: [
          "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 6,
        isNewArrival: false,
        isFeatured: true
      },
      {
        name: "Elegant 18k Gold Plated Chain",
        description: "Simple, lustrous 18k yellow gold-plated daily wear neck chain with durable high-polish links. Elegant design that layers perfectly.",
        mrp: 899,
        sellingPrice: 349,
        category: "Jewellery",
        subCategory: "Chains",
        images: [
          "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 14,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "Cubic Zirconia Tennis Bracelet",
        description: "Premium elegant tennis bracelet adorned with brilliant micro-pave cubic zirconia crystals. Safe brass core with high-grade rhodium rose-gold finish.",
        mrp: 1299,
        sellingPrice: 549,
        category: "Jewellery",
        subCategory: "Bracelets",
        images: [
          "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 8,
        isNewArrival: true,
        isFeatured: true
      },
      {
        name: "Solitaire Rose Gold Adjustable Ring",
        description: "Dazzling solitaire crystal ring with an elegant split-shank design. Adjustable band size to comfortably fit any finger.",
        mrp: 599,
        sellingPrice: 199,
        category: "Jewellery",
        subCategory: "Rings",
        images: [
          "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 18,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "Ferozepur Designer Glass Bangles Set",
        description: "Set of 24 stunning multi-color velvet finish glass bangles embellished with micro-glitter lines. Traditional festive charm.",
        mrp: 399,
        sellingPrice: 179,
        category: "Jewellery",
        subCategory: "Glass Bangles",
        images: [
          "https://images.unsplash.com/photo-1611085583191-a3b1a1a89db4?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 10,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "Antique Finish Kada Bangles (Pair)",
        description: "Pair of openable gold imitation kada bangles with exquisite ruby red stone studs and classic elephant motif carvings.",
        mrp: 1299,
        sellingPrice: 499,
        category: "Jewellery",
        subCategory: "Gold Imitation Bangles",
        images: [
          "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 0, // Out of stock
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "German Silver Traditional Anklets",
        description: "Beautiful oxidised german silver anklets (payal) with tiny ringing ghungroo bells. Perfect rustic elegance to complete traditional wear.",
        mrp: 799,
        sellingPrice: 299,
        category: "Jewellery",
        subCategory: "Anklets",
        images: [
          "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 9,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "Peacock Motif CZ Dollar Pendant",
        description: "Stunning peacock motif designer dollar (pendant) embellished with high-grade semi-precious emeralds and rubies. Fits standard gold chains.",
        mrp: 699,
        sellingPrice: 249,
        category: "Jewellery",
        subCategory: "Dollars",
        images: [
          "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 15,
        isNewArrival: false,
        isFeatured: false
      },

      // CATEGORY: Accessories (5 products)
      {
        name: "Vintage French Matte Hair Clutch",
        description: "Durable premium heavy-duty acrylic hair clutch with a stunning luxurious matte velvet-touch coat. Smooth grip that won't slip or break hair.",
        mrp: 299,
        sellingPrice: 99,
        category: "Accessories",
        subCategory: "Hair Clutches",
        images: [
          "https://images.unsplash.com/photo-1590156221122-c8b8a4a3df51?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 30,
        isNewArrival: true,
        isFeatured: false
      },
      {
        name: "Luxe Pearl Studded Hair Claw",
        description: "Stunning metallic gold-toned hair claw embellished with high-lustre faux pearls. Creates a highly sophisticated French twist hairstyle in seconds.",
        mrp: 399,
        sellingPrice: 149,
        category: "Accessories",
        subCategory: "Hair Clutches",
        images: [
          "https://images.unsplash.com/photo-1590156221122-c8b8a4a3df51?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 14,
        isNewArrival: true,
        isFeatured: true
      },
      {
        name: "Antique covering Lakshmi Waist Belt",
        description: "Classic high-quality covering jewellery oddiyanam (waist belt) featuring detailed Goddess Lakshmi seated on a lotus, flanked by peacocks.",
        mrp: 1999,
        sellingPrice: 899,
        category: "Accessories",
        subCategory: "Covering Jewellery",
        images: [
          "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 5,
        isNewArrival: false,
        isFeatured: true
      },
      {
        name: "Daily Wear Covering Gold Bangles",
        description: "Set of 4 thin premium daily-wear covering gold-plated bangles with lifetime micro-lacquer polish that resists color fading.",
        mrp: 799,
        sellingPrice: 349,
        category: "Accessories",
        subCategory: "Covering Jewellery",
        images: [
          "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 12,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "Floral Motif Covering Armlet",
        description: "Stunning Vanki (armlet) in premium quality covering gold finish. Studded with semi-precious rubies and tiny pearls dangling below.",
        mrp: 999,
        sellingPrice: 399,
        category: "Accessories",
        subCategory: "Covering Jewellery",
        images: [
          "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 0,
        isNewArrival: false,
        isFeatured: false
      },

      // CATEGORY: Cosmetics (3 products)
      {
        name: "Luxe Matte Velvet Lipstick",
        description: "Rich, super-pigmented velvet matte formula that lasts up to 12 hours. Enriched with vitamin E and Jojoba oil to keep lips hydrated.",
        mrp: 699,
        sellingPrice: 349,
        category: "Cosmetics",
        subCategory: "Cosmetics",
        images: [
          "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=600",
          "https://images.unsplash.com/photo-1625093742435-6fa192b6fb10?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 20,
        isNewArrival: true,
        isFeatured: true
      },
      {
        name: "Ultra-Fine Loose Setting Powder",
        description: "Translucent ultra-fine mineral setting powder that controls shine for a flawless airbrushed look. Absorbs sweat and lasts all day.",
        mrp: 899,
        sellingPrice: 449,
        category: "Cosmetics",
        subCategory: "Cosmetics",
        images: [
          "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 11,
        isNewArrival: false,
        isFeatured: false
      },
      {
        name: "High Gloss Hydra Lip Plumper",
        description: "Gives a gorgeous high-shine reflective mirror finish with a subtle hint of rose gold shimmer. Formulated with hydrating hyaluronic acid.",
        mrp: 599,
        sellingPrice: 299,
        category: "Cosmetics",
        subCategory: "Cosmetics",
        images: [
          "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=600"
        ],
        stock: 16,
        isNewArrival: true,
        isFeatured: true
      }
    ];

    // Seed products directly into Firestore cloud database so all devices and phones see them!
    const results: Product[] = [];
    try {
      console.info("Seeding boutique catalog to cloud Firestore database...");
      for (const prod of demoProducts) {
        const discount = Math.round(((prod.mrp - prod.sellingPrice) / prod.mrp) * 100);
        const newProduct = {
          ...prod,
          discount,
          createdAt: Date.now(),
          isPublished: true
        };
        const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), newProduct);
        results.push({
          ...newProduct,
          id: docRef.id
        });
      }
      saveLocalProducts(results);
      console.info(`[Cloud Storage] Successfully seeded ${results.length} boutique products into cloud database!`);
      return results;
    } catch (err: any) {
      console.warn("Firestore seeding failed/offline, using client-side fallback:", err);
      const fallbackList = demoProducts.map((prod, index) => {
        const discount = Math.round(((prod.mrp - prod.sellingPrice) / prod.mrp) * 100);
        return {
          ...prod,
          id: `demo-${index}`,
          discount,
          createdAt: Date.now() - index * 60000,
          isPublished: true
        };
      });
      saveLocalProducts(fallbackList);
      return fallbackList;
    }
  } catch (outerError) {
    console.error("Outer error during seed check:", outerError);
    return [];
  }
}
