import {
  Controller,
  Get,
  Param,
  Query,
  Inject,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import {
  PRODUCT_REPOSITORY,
  ProductRepository,
} from '../../domain/ports.js';
import { Product } from '../../domain/product.js';
import { PaginationDto } from './http/dto/pagination.dto.js';
import { GetProductsDto } from './http/dto/get-products.dto.js';

@ApiTags('products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all products with pagination and filters' })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of products',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'cat', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  async listProducts(@Query() dto: GetProductsDto) {
    const result = await this.productRepository.findAll({
      page: dto.page,
      limit: dto.limit,
      cat: dto.cat,
      search: dto.search,
    });
    return result.match(
      ({ data, meta }) => ({
        success: true,
        data: {
          products: data.map((p) => ({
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
          meta,
        },
      }),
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
