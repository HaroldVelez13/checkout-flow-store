import {
  Controller,
  Get,
  Post,
  Query,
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
  ApiQuery,
} from '@nestjs/swagger';
import {
  CUSTOMER_REPOSITORY,
  CustomerRepository,
} from '../../../payments/domain/ports.js';
import { Customer } from '../../../payments/domain/customer.js';
import { CreateCustomerDto } from './http/dto/create-customer.dto.js';
import { GetCustomersDto } from './http/dto/get-customers.dto.js';

@ApiTags('customers')
@ApiBearerAuth()
@Controller('customers')
export class CustomersController {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get customer by email' })
  @ApiResponse({ status: 200, description: 'Customer found' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  @ApiQuery({ name: 'email', required: false, type: String })
  async getCustomer(@Query() dto: GetCustomersDto) {
    if (!dto.email) {
      throw new NotFoundException('Email query parameter is required');
    }
    const result = await this.customerRepository.findByEmail(dto.email);
    if (result.isErr()) {
      throw new InternalServerErrorException(result.error.message);
    }
    const customer = result.value;
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return {
      success: true,
      data: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        departamento: customer.departamento,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      },
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiResponse({ status: 201, description: 'Customer created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createCustomer(@Body() dto: CreateCustomerDto) {
    const customerResult = Customer.create({
      email: dto.email,
      name: dto.name,
      phone: dto.phone,
      address: dto.address,
      city: dto.city,
      departamento: dto.departamento,
    });
    if (customerResult.isErr()) {
      throw new InternalServerErrorException(customerResult.error.message);
    }
    const saveResult = await this.customerRepository.save(customerResult.value);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException(saveResult.error.message);
    }
    const customer = customerResult.value;
    return {
      success: true,
      data: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        departamento: customer.departamento,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      },
    };
  }
}
