import {
  Controller,
  Get,
  Param,
  Inject,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import {
  PRODUCT_REPOSITORY,
  ProductRepository,
} from '../../domain/ports.js';
import { Product } from '../../domain/product.js';
import { PaginationDto } from './http/dto/pagination.dto.js';

@ApiTags('products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all products' })
  @ApiResponse({
    status: 200,
    description: 'List of products',
  })
  async listProducts() {
    const result = await this.productRepository.findAll();
    return result.match(
      (products) =>
        products.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          category: p.category,
          price: p.price.amount,
          currency: p.price.currency,
          stock: p.stock.value,
          imageUrl: p.imageUrl,
          version: p.version,
        })),
      (error) => {
        throw new InternalServerErrorException(error.message);
      },
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiResponse({
    status: 200,
    description: 'Product found',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async getProduct(@Param('id') id: string) {
    const result = await this.productRepository.findById(id);
    if (result.isErr()) {
      throw new NotFoundException(result.error.message);
    }
    const product = result.value;
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return {
      success: true,
      data: {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price.amount,
        currency: product.price.currency,
        stock: product.stock.value,
        imageUrl: product.imageUrl,
        version: product.version,
      },
    };
  }
}
