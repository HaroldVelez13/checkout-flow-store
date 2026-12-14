import {
  Controller,
  Get,
  Post,
  Param,
  Body,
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
  DELIVERY_REPOSITORY,
  DeliveryRepository,
} from '../../../payments/domain/ports.js';
import { Delivery } from '../../../payments/domain/delivery.js';
import { CreateDeliveryDto } from './http/dto/create-delivery.dto.js';

@ApiTags('deliveries')
@ApiBearerAuth()
@Controller('deliveries')
export class DeliveriesController {
  constructor(
    @Inject(DELIVERY_REPOSITORY)
    private readonly deliveryRepository: DeliveryRepository,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new delivery' })
  @ApiResponse({ status: 201, description: 'Delivery created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createDelivery(@Body() dto: CreateDeliveryDto) {
    const deliveryResult = Delivery.create({
      transactionId: dto.transactionId,
      customerId: dto.customerId,
      address: dto.address,
      city: dto.city,
      departamento: dto.departamento,
      quantity: dto.quantity,
    });
    if (deliveryResult.isErr()) {
      throw new InternalServerErrorException(deliveryResult.error.message);
    }
    const saveResult = await this.deliveryRepository.save(deliveryResult.value);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException(saveResult.error.message);
    }
    const delivery = deliveryResult.value;
    return {
      success: true,
      data: {
        id: delivery.id,
        transactionId: delivery.transactionId,
        customerId: delivery.customerId,
        address: delivery.address,
        city: delivery.city,
        departamento: delivery.departamento,
        quantity: delivery.quantity,
        status: delivery.status,
        createdAt: delivery.createdAt,
        updatedAt: delivery.updatedAt,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a delivery by ID' })
  @ApiResponse({ status: 200, description: 'Delivery found' })
  @ApiResponse({ status: 404, description: 'Delivery not found' })
  async getDelivery(@Param('id') id: string) {
    const result = await this.deliveryRepository.findById(id);
    if (result.isErr()) {
      throw new InternalServerErrorException(result.error.message);
    }
    const delivery = result.value;
    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }
    return {
      success: true,
      data: {
        id: delivery.id,
        transactionId: delivery.transactionId,
        customerId: delivery.customerId,
        address: delivery.address,
        city: delivery.city,
        status: delivery.status,
        createdAt: delivery.createdAt,
        updatedAt: delivery.updatedAt,
      },
    };
  }
}
