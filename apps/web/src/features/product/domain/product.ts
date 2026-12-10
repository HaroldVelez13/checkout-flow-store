/**
 * Product domain types and enrichment helpers.
 * Pure functions with zero dependencies.
 */

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  priceCents: number;
  stock: number;
}

export interface ProductReview {
  rating: number;
  text: string;
  author: string;
}

export interface EnrichedProduct {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  stock: number;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews: ProductReview[];
  deliveryEstimate: string;
  returnPolicy: string;
}

export interface BaseProduct {
  id: string;
  name: string;
  price: string;
  currency: string;
  stock: number;
}

const PRODUCT_ENRICHMENT: Record<string, Omit<EnrichedProduct, 'id' | 'name' | 'priceCents' | 'currency' | 'stock'>> = {
  'prod-a': {
    description: 'Premium wireless headphones with noise cancellation and 30h battery life.',
    images: [
      { url: '/images/prod-a-1.jpg', alt: 'Premium wireless headphones front view' },
      { url: '/images/prod-a-2.jpg', alt: 'Premium wireless headphones side view' },
    ],
    variants: [
      { id: 'var-a-black', name: 'Black', priceCents: 500000, stock: 12 },
      { id: 'var-a-white', name: 'White', priceCents: 500000, stock: 8 },
      { id: 'var-a-blue', name: 'Blue', priceCents: 520000, stock: 2 },
    ],
    reviews: [
      { rating: 5, text: 'Excellent sound quality and comfort.', author: 'María G.' },
      { rating: 4, text: 'Great battery life, recommended.', author: 'Carlos R.' },
    ],
    deliveryEstimate: '2-3 business days',
    returnPolicy: '30-day free returns',
  },
  'prod-b': {
    description: 'Smart watch with heart rate monitoring, GPS, and water resistance.',
    images: [
      { url: '/images/prod-b-1.jpg', alt: 'Smart watch with black band' },
      { url: '/images/prod-b-2.jpg', alt: 'Smart watch with sport band' },
    ],
    variants: [
      { id: 'var-b-black', name: 'Black', priceCents: 1000000, stock: 5 },
      { id: 'var-b-silver', name: 'Silver', priceCents: 1000000, stock: 1 },
    ],
    reviews: [
      { rating: 5, text: 'Love the fitness tracking features.', author: 'Ana L.' },
      { rating: 5, text: 'Great value for the price.', author: 'Luis M.' },
    ],
    deliveryEstimate: '3-5 business days',
    returnPolicy: '30-day free returns',
  },
  'prod-c': {
    description: 'Portable Bluetooth speaker with 360° sound and IPX7 waterproof rating.',
    images: [
      { url: '/images/prod-c-1.jpg', alt: 'Portable Bluetooth speaker blue' },
      { url: '/images/prod-c-2.jpg', alt: 'Portable Bluetooth speaker black' },
    ],
    variants: [
      { id: 'var-c-blue', name: 'Blue', priceCents: 250000, stock: 0 },
      { id: 'var-c-black', name: 'Black', priceCents: 250000, stock: 15 },
    ],
    reviews: [
      { rating: 4, text: 'Good sound, compact size.', author: 'Elena P.' },
    ],
    deliveryEstimate: '2-4 business days',
    returnPolicy: '30-day free returns',
  },
};

/**
 * Enrich a base product from the API with local content (images, variants, reviews).
 * Keyed by product id since the API returns only core fields.
 */
export function enrichProduct(base: BaseProduct): EnrichedProduct {
  const enrichment =
    PRODUCT_ENRICHMENT[base.id] ?? {
      description: 'High-quality product.',
      images: [{ url: '/images/placeholder.jpg', alt: base.name }],
      variants: [
        {
          id: `var-${base.id}-default`,
          name: 'Default',
          priceCents: parseInt(base.price, 10),
          stock: base.stock,
        },
      ],
      reviews: [],
      deliveryEstimate: '3-5 business days',
      returnPolicy: '30-day free returns',
    };

  return {
    id: base.id,
    name: base.name,
    description: enrichment.description,
    priceCents: parseInt(base.price, 10),
    currency: base.currency,
    stock: base.stock,
    images: enrichment.images,
    variants: enrichment.variants,
    reviews: enrichment.reviews,
    deliveryEstimate: enrichment.deliveryEstimate,
    returnPolicy: enrichment.returnPolicy,
  };
}

/**
 * Pure predicate: is the product variant out of stock?
 */
export function isOutOfStock(stock: number): boolean {
  return stock <= 0;
}

/**
 * Pure predicate: is the product variant low on stock?
 */
export function isLowStock(stock: number): boolean {
  return stock > 0 && stock < 3;
}

/**
 * Pure predicate: is the product variant in stock?
 */
export function isInStock(stock: number): boolean {
  return stock > 0;
}

/**
 * Pure predicate: can add to cart given stock and quantity?
 */
export function canAddToCart(
  stock: number,
  quantity: number,
  maxQuantity: number,
): boolean {
  return isInStock(stock) && quantity > 0 && quantity <= maxQuantity;
}
