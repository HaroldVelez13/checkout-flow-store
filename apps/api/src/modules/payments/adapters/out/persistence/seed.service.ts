import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  ProductRepository,
} from '../../../domain/ports.js';
import { Product } from '../../../domain/product.js';
import { Money } from '../../../domain/value-objects/money.vo.js';
import { Stock } from '../../../domain/value-objects/stock.vo.js';

const PRODUCTS = [
  /* ===== Ropa (12) ===== */
  {
    name: 'WARA Oversized Hoodie',
    description: 'Hoodie oversize de algodón pesado',
    category: 'ropa',
    priceCents: '149900',
    stock: 18,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-1/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Cargo Pants Beige',
    description: 'Pantalones cargo con múltiples bolsillos',
    category: 'ropa',
    priceCents: '129900',
    stock: 15,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-2/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Linen Shirt White',
    description: 'Camisa de lino blanca, corte relajado',
    category: 'ropa',
    priceCents: '109900',
    stock: 20,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-3/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Cropped Tee',
    description: 'Crop tee de algodón orgánico',
    category: 'ropa',
    priceCents: '69900',
    stock: 22,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-4/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Denim Jacket',
    description: 'Chaqueta denim clásica lavada',
    category: 'ropa',
    priceCents: '189900',
    stock: 12,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-5/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Knit Sweater',
    description: 'Sweater de punto fino, cuello redondo',
    category: 'ropa',
    priceCents: '119900',
    stock: 16,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-6/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Pleated Skirt',
    description: 'Falda plisada de tiro alto',
    category: 'ropa',
    priceCents: '89900',
    stock: 14,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-7/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Utility Shorts',
    description: 'Shorts utilitarios de lona resistente',
    category: 'ropa',
    priceCents: '79900',
    stock: 19,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-8/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Bomber Jacket',
    description: 'Bomber ligero con puños elásticos',
    category: 'ropa',
    priceCents: '169900',
    stock: 10,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-9/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Ribbed Tank',
    description: 'Tirantes acanalados, ajuste ceñido',
    category: 'ropa',
    priceCents: '54900',
    stock: 24,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-10/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Wide Leg Jeans',
    description: 'Jeans tiro alto, perna ancha',
    category: 'ropa',
    priceCents: '159900',
    stock: 13,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-11/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Wool Coat',
    description: 'Abrigo de lana, corte estructurado',
    category: 'ropa',
    priceCents: '249900',
    stock: 13,
    imageUrl: 'https://picsum.photos/seed/WARA-ropa-12/500/500',
    isNew: true,
    isOferta: false,
  },
  /* ===== Accesorios (8) ===== */
  {
    name: 'WARA W-Bag Mini',
    description: 'Bolso mini con logo W bordado',
    category: 'accesorios',
    priceCents: '99900',
    stock: 17,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-1/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA W-Bag Large',
    description: 'Bolso grande para el día a día',
    category: 'accesorios',
    priceCents: '139900',
    stock: 11,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-2/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Cap',
    description: 'Gorra drill con logo W frontal',
    category: 'accesorios',
    priceCents: '59900',
    stock: 21,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-3/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Beanie',
    description: 'Gorro de punto para frío',
    category: 'accesorios',
    priceCents: '49900',
    stock: 23,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-4/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Leather Belt',
    description: 'Cinturón de cuero con hebilla metálica',
    category: 'accesorios',
    priceCents: '79900',
    stock: 16,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-5/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Silk Scarf',
    description: 'Foulard de seda estampado',
    category: 'accesorios',
    priceCents: '89900',
    stock: 14,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-6/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Tote Canvas',
    description: 'Tote de lona resistente y reutilizable',
    category: 'accesorios',
    priceCents: '64900',
    stock: 20,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-7/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Keychain W',
    description: 'Llavero con logotipo WARA',
    category: 'accesorios',
    priceCents: '24900',
    stock: 24,
    imageUrl: 'https://picsum.photos/seed/WARA-acc-8/500/500',
    isNew: false,
    isOferta: false,
  },
  /* ===== Hogar (8) ===== */
  {
    name: 'WARA Ceramic Mug',
    description: 'Taza de cerámica para café o té',
    category: 'hogar',
    priceCents: '34900',
    stock: 20,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-1/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Throw Pillow',
    description: 'Cojín decorativo de lino',
    category: 'hogar',
    priceCents: '59900',
    stock: 15,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-2/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Linen Blanket',
    description: 'Manta de lino ligera, doble faz',
    category: 'hogar',
    priceCents: '139900',
    stock: 10,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-3/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Aroma Candle',
    description: 'Vela aromática de cera de soja',
    category: 'hogar',
    priceCents: '54900',
    stock: 18,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-4/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Vase Minimal',
    description: 'Jarrón minimalista de cerámica',
    category: 'hogar',
    priceCents: '79900',
    stock: 12,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-5/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Desk Lamp',
    description: 'Lámpara de escritorio LED regulable',
    category: 'hogar',
    priceCents: '119900',
    stock: 9,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-6/500/500',
    isNew: false,
    isOferta: false,
  },
  {
    name: 'WARA Wall Art W',
    description: 'Cuadro con logo W en marco',
    category: 'hogar',
    priceCents: '109900',
    stock: 11,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-7/500/500',
    isNew: true,
    isOferta: false,
  },
  {
    name: 'WARA Storage Basket',
    description: 'Cesta de almacenamiento tejida',
    category: 'hogar',
    priceCents: '89900',
    stock: 14,
    imageUrl: 'https://picsum.photos/seed/WARA-hogar-8/500/500',
    isNew: false,
    isOferta: false,
  },
  /* ===== Ofertas (4) ===== */
  {
    name: 'WARA Hoodie Past Season -30%',
    description: 'Hoodie temporada pasada con descuento',
    category: 'ofertas',
    priceCents: '104930',
    stock: 8,
    imageUrl: '/logo-w-bag-512.png',
    isNew: false,
    isOferta: true,
  },
  {
    name: 'WARA Tote Past -40%',
    description: 'Tote bag temporada pasada con descuento',
    category: 'ofertas',
    priceCents: '38940',
    stock: 10,
    imageUrl: '/logo-w-bag-512.png',
    isNew: false,
    isOferta: true,
  },
  {
    name: 'WARA Mug Set -20%',
    description: 'Juego de tazas cerámica con descuento',
    category: 'ofertas',
    priceCents: '71920',
    stock: 12,
    imageUrl: '/logo-w-bag-512.png',
    isNew: false,
    isOferta: true,
  },
  {
    name: 'WARA Cap Past -25%',
    description: 'Gorra drill temporada pasada con descuento',
    category: 'ofertas',
    priceCents: '44925',
    stock: 9,
    imageUrl: '/logo-w-bag-512.png',
    isNew: false,
    isOferta: true,
  },
] as const;

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async onModuleInit() {
    this.logger.log('Seeding...');
    try {
      const countResult = await this.productRepository.count();
      if (countResult.isErr()) {
        this.logger.error(
          `Failed to count products: ${countResult.error.message}`,
        );
        return;
      }

      if (countResult.value && countResult.value > 0) {
        this.logger.log('Seed skipped, products exist');
        return;
      }

      let seeded = 0;
      for (const p of PRODUCTS) {
        const priceResult = Money.create(p.priceCents, 'COP');
        if (priceResult.isErr()) {
          this.logger.error(
            `Failed to create price for ${p.name}: ${priceResult.error.message}`,
          );
          continue;
        }

        const stockResult = Stock.create(p.stock, 0);
        if (stockResult.isErr()) {
          this.logger.error(
            `Failed to create stock for ${p.name}: ${stockResult.error.message}`,
          );
          continue;
        }

        const productResult = Product.create({
          name: p.name,
          description: p.description,
          category: p.category,
          price: priceResult.value,
          stock: stockResult.value,
          imageUrl: p.imageUrl,
        });

        if (productResult.isErr()) {
          this.logger.error(
            `Failed to create product ${p.name}: ${productResult.error.message}`,
          );
          continue;
        }

        const saveResult = await this.productRepository.save(
          productResult.value,
        );
        if (saveResult.isErr()) {
          this.logger.error(
            `Failed to save product ${p.name}: ${saveResult.error.message}`,
          );
          continue;
        }

        seeded++;
      }

      this.logger.log(`Seeded ${seeded} products`);
    } catch (error) {
      this.logger.error(`Seed failed: ${error}`);
    }
  }
}
