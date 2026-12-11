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
  {
    name: 'Mochila WARA Canvas',
    description: 'Mochila eco canvas resistente y duradera',
    category: 'Accesorios',
    priceCents: '8990000',
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
  },
  {
    name: 'Camiseta Orgánica WARA',
    description: 'Algodón orgánico, corte cómodo',
    category: 'Ropa',
    priceCents: '5990000',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
  },
  {
    name: 'Tote Bag WARA',
    description: 'Tote reutilizable para el día a día',
    category: 'Accesorios',
    priceCents: '3490000',
    stock: 60,
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400',
  },
  {
    name: 'Gorra WARA',
    description: 'Gorra drill, talla única',
    category: 'Accesorios',
    priceCents: '4590000',
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400',
  },
  {
    name: 'Botella Acero WARA',
    description: 'Botella acero inoxidable 500ml',
    category: 'Hogar',
    priceCents: '7890000',
    stock: 20,
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e2?w=400',
  },
  {
    name: 'Libreta Kraft WARA',
    description: 'Libreta papel reciclado, tapa kraft',
    category: 'Papelería',
    priceCents: '2590000',
    stock: 100,
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400',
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
