import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  ProductRepository,
} from '../../../domain/ports.js';
import { Product } from '../../../domain/product.js';
import { Money } from '../../../domain/value-objects/money.vo.js';
import { Stock } from '../../../domain/value-objects/stock.vo.js';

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

      const products = [
        {
          name: 'Product A',
          priceCents: '5000000',
          currency: 'COP',
          stock: 10,
        },
        {
          name: 'Product B',
          priceCents: '10000000',
          currency: 'COP',
          stock: 10,
        },
        {
          name: 'Product C',
          priceCents: '2500000',
          currency: 'COP',
          stock: 10,
        },
      ];

      let seeded = 0;
      for (const p of products) {
        const priceResult = Money.create(p.priceCents, p.currency);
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
          price: priceResult.value,
          stock: stockResult.value,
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
