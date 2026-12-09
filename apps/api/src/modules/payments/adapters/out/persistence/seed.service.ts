import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  ProductRepository,
} from '../../../domain/ports.js';
import { Product } from '../../../domain/product.js';
import { Money, Stock } from '../../../domain/product.js';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async onModuleInit() {
    try {
      const result = await this.productRepository.findAll();
      if (result.isErr()) {
        this.logger.error(
          `Failed to check existing products: ${result.error.message}`,
        );
        return;
      }

      if (result.value && result.value.length > 0) {
        this.logger.log('Products already seeded, skipping.');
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

      for (const p of products) {
        const priceResult = Money.create(p.priceCents, p.currency);
        if (priceResult.isErr()) {
          this.logger.error(
            `Failed to create price for ${p.name}: ${priceResult.error.message}`,
          );
          continue;
        }

        const stockResult = Stock.create(p.stock);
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

        this.logger.log(`Seeded product: ${p.name}`);
      }
    } catch (error) {
      this.logger.error(`Seed failed: ${error}`);
    }
  }
}
