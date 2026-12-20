
export interface ProductGalleryImage {
  id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  backImageUrl?: string;
  images?: string[];
  category: string;
  description?: string;
  stock?: number;
  material?: string;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface CartItem {
  id: string; // unique ID for the cart entry (product + color)
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  color: string;
}
