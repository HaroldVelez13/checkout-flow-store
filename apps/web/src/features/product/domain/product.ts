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
  category: string;
  priceCents: number;
  currency: string;
  stock: number;
  imageUrl: string;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews: ProductReview[];
  deliveryEstimate: string;
  returnPolicy: string;
}

export interface BaseProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  currency: string;
  stock: number;
  imageUrl: string;
}

/**
 * Enrich a base product from the API with local content (images, variants, reviews).
 * Keyed by product id since the API returns only core fields.
 */
export function enrichProduct(base: BaseProduct): EnrichedProduct {
  const variantId = `var-${base.id}-default`;
  const variantPriceCents = parseInt(base.price, 10);

  return {
    id: base.id,
    name: base.name,
    description: base.description || 'High-quality product.',
    category: base.category || 'General',
    priceCents: variantPriceCents,
    currency: base.currency,
    stock: base.stock,
    imageUrl: base.imageUrl,
    images: [{ url: base.imageUrl, alt: base.name }],
    variants: [
      {
        id: variantId,
        name: 'Default',
        priceCents: variantPriceCents,
        stock: base.stock,
      },
    ],
    reviews: [],
    deliveryEstimate: '2-3 business days',
    returnPolicy: '30-day free returns',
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
