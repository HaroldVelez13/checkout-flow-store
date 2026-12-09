import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { err, ok, Result } from 'neverthrow';
import {
  CreateTransactionUseCase,
} from '../../application/create-transaction.use-case.js';
import {
  ProcessWompiPaymentUseCase,
} from '../../application/process-payment.use-case.js';
import {
  PRODUCT_REPOSITORY,
  TRANSACTION_REPOSITORY,
  ProductRepository,
  TransactionRepository,
} from '../../domain/ports.js';
import { CreateTransactionDto } from './http/dto/create-transaction.dto.js';
import { ProcessPaymentDto } from './http/dto/process-payment.dto.js';
import { PaginationDto } from './http/dto/pagination.dto.js';
import { Product } from '../../domain/product.js';
import { Transaction } from '../../domain/transaction.js';

@ApiTags('transactions')
@ApiBearerAuth()
@Controller('transactions')
export class TransactionsController {
  constructor(
    @Inject(CreateTransactionUseCase)
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    @Inject(ProcessWompiPaymentUseCase)
    private readonly processWompiPaymentUseCase: ProcessWompiPaymentUseCase,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: TransactionRepository,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiResponse({
    status: 201,
    description: 'Transaction created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error or business rule violation',
  })
  async createTransaction(@Body() dto: CreateTransactionDto) {
    const result: Result<Transaction, Error> =
      await this.createTransactionUseCase.execute({
        productId: dto.productId,
        quantity: dto.quantity,
        customerEmail: dto.customerEmail,
        customerName: dto.customerName,
        acceptanceToken: dto.acceptanceToken,
        cardToken: dto.cardToken,
      });

    if (result.isErr()) {
      const e = result.error as unknown as { kind: string; message: string };
      return {
        success: false,
        error: { kind: e.kind, message: e.message },
      };
    }

    return {
      success: true,
      data: {
        id: result.value.id,
        reference: result.value.reference,
        amountInCents: result.value.amountInCents,
        currency: result.value.currency,
        status: result.value.status,
        productId: result.value.productId,
        customerId: result.value.customerId,
        createdAt: result.value.createdAt,
      },
    };
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Process payment for a transaction' })
  @ApiResponse({
    status: 200,
    description: 'Payment processed successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Transaction not found',
  })
  async processPayment(
    @Param('id') id: string,
    @Body() dto: ProcessPaymentDto,
  ) {
    // The WOMPI_GATEWAY is injected into the use case via the module
    // We need to pass it through. For now, delegate to the use case.
    const result: Result<Transaction, Error> =
      await this.processWompiPaymentUseCase.execute({
        transactionId: id,
        wompiGateway: undefined as any,
      });

    if (result.isErr()) {
      const e = result.error as unknown as { kind: string; message: string };
      return {
        success: false,
        error: { kind: e.kind, message: e.message },
      };
    }

    return {
      success: true,
      data: {
        id: result.value.id,
        reference: result.value.reference,
        status: result.value.status,
        updatedAt: result.value.updatedAt,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a transaction by ID' })
  @ApiResponse({
    status: 200,
    description: 'Transaction found',
  })
  @ApiResponse({
    status: 404,
    description: 'Transaction not found',
  })
  async getTransaction(@Param('id') id: string) {
    const result = await this.transactionRepository.findById(id);
    if (result.isErr()) {
      throw new NotFoundException(result.error.message);
    }
    const transaction = result.value;
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return {
      success: true,
      data: {
        id: transaction.id,
        reference: transaction.reference,
        amountInCents: transaction.amountInCents,
        currency: transaction.currency,
        status: transaction.status,
        productId: transaction.productId,
        customerId: transaction.customerId,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      },
    };
  }

  @Get('reference/:reference')
  @ApiOperation({ summary: 'Get a transaction by reference' })
  @ApiResponse({
    status: 200,
    description: 'Transaction found',
  })
  @ApiResponse({
    status: 404,
    description: 'Transaction not found',
  })
  async getTransactionByReference(@Param('reference') reference: string) {
    const result = await this.transactionRepository.findByReference(reference);
    if (result.isErr()) {
      throw new NotFoundException(result.error.message);
    }
    const transaction = result.value;
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return {
      success: true,
      data: {
        id: transaction.id,
        reference: transaction.reference,
        amountInCents: transaction.amountInCents,
        currency: transaction.currency,
        status: transaction.status,
        productId: transaction.productId,
        customerId: transaction.customerId,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      },
    };
  }
}
