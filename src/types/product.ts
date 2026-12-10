export type ShoeCategory = 'Running' | 'Lifestyle' | 'Basketball' | 'Training';

export interface ProductColor {
  name: string;
  hex: string;
  imageFilter?: string;
}

export interface ProductImageView {
  src: string;
  alt: string;
  viewLabel: string;
  transformClass?: string;
  angle?: 'front' | 'side' | 'back' | 'top' | 'detail';
  source?: string;
  verificationStatus?: 'verified' | 'unverified';
}

export interface ProductVariant {
  id: string;
  color: string;
  name: string;
  hex: string;
  price?: number;
  stock?: number;
  images: ProductImageView[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ShoeCategory;
  price: number;
  discountPrice: number | null;
  description: string;
  images: ProductImageView[];
  variants: ProductVariant[];
  availableSizes: number[];
  availableColors: ProductColor[];
  rating: number;
  reviews: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  stock: number;
  specs: {
    weight: string;
    drop: string;
    upper: string;
  };
}

export interface CartItem {
  key: string;
  productId: string;
  size: number;
  color: ProductColor;
  quantity: number;
}

export interface CheckoutDraft {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  orderNotes: string;
  paymentMethod: 'cod' | 'bank_transfer' | 'card_on_delivery';
}

export interface WhatsAppOrderItem {
  productId: string;
  name: string;
  brand: string;
  image: string;
  size: number;
  colorName: string;
  colorHex: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: string;
  items: {
    productId: string;
    name: string;
    brand: string;
    image: string;
    size: number;
    colorName: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
}
