import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Inject,
  NotFoundException,
  BadRequestException,
  Headers,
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
  API_IDEMPOTENCY_REPOSITORY,
} from '../../domain/ports.js';
import { CreateTransactionDto } from './http/dto/create-transaction.dto.js';
import { ProcessPaymentDto } from './http/dto/process-payment.dto.js';
import { PaginationDto } from './http/dto/pagination.dto.js';
import { Product } from '../../domain/product.js';
import { Transaction } from '../../domain/transaction.js';
import { ApiIdempotencyRepository } from '../../adapters/out/persistence/api-idempotency.repository.js';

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
    @Inject(API_IDEMPOTENCY_REPOSITORY)
    private readonly idempotencyRepository: ApiIdempotencyRepository,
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
  async createTransaction(
    @Body() dto: CreateTransactionDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    const key = idempotencyKey ?? `idem-${crypto.randomUUID()}`;

    // Fast path: check if idempotency record exists and is completed
    const existing = await this.idempotencyRepository.findByKey(key);
    if (existing.isErr()) {
      return {
        success: false,
        error: { kind: 'query_failed', message: existing.error.message },
      };
    }
    const record = existing.value;
    if (record && record.status === 'COMPLETED') {
      return {
        success: true,
        data: record.result,
        idempotent: true,
      };
    }

    // Insert PROCESSING record before business logic
    const createResult = await this.idempotencyRepository.createProcessing(key, '');
    if (createResult.isErr()) {
      // Duplicate key - another request is processing or completed
      const retry = await this.idempotencyRepository.findByKey(key);
      if (retry.isErr() || !retry.value) {
        return {
          success: false,
          error: { kind: 'duplicate_reference', message: 'Duplicate idempotency key' },
        };
      }
      if (retry.value!.status === 'COMPLETED') {
        return {
          success: true,
          data: retry.value!.result,
          idempotent: true,
        };
      }
      return {
        success: false,
        error: { kind: 'conflict', message: 'Request already in progress' },
      };
    }

    // Execute business logic
    const result: Result<Transaction, Error> =
      await this.createTransactionUseCase.execute({
        productId: dto.productId,
        quantity: dto.quantity,
        customerEmail: dto.customerEmail,
        customerName: dto.customerName,
        acceptanceToken: dto.acceptanceToken,
        cardToken: dto.cardToken,
        idempotencyKey: key,
      });

    if (result.isErr()) {
      // Mark idempotency as failed
      await this.idempotencyRepository.complete(key, {
        success: false,
        error: { kind: (result.error as { kind?: string })?.kind ?? 'error', message: result.error.message },
      });
      const e = result.error as unknown as { kind: string; message: string };
      return {
        success: false,
        error: { kind: e.kind, message: e.message },
      };
    }

    const responseData = {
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

    // Update idempotency record to COMPLETED with result
    // Store the reference in the processing record too
    await this.idempotencyRepository.complete(key, responseData);

    return responseData;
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
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    const key = idempotencyKey ?? `idem-${crypto.randomUUID()}`;

    // Fast path: check if idempotency record exists and is completed
    const existing = await this.idempotencyRepository.findByKey(key);
    if (existing.isErr()) {
      return {
        success: false,
        error: { kind: 'query_failed', message: existing.error.message },
      };
    }
    const record = existing.value;
    if (record && record.status === 'COMPLETED') {
      return {
        success: true,
        data: record.result,
        idempotent: true,
      };
    }

    // Insert PROCESSING record before business logic
    const createResult = await this.idempotencyRepository.createProcessing(key, '');
    if (createResult.isErr()) {
      const retry = await this.idempotencyRepository.findByKey(key);
      if (retry.isErr() || !retry.value) {
        return {
          success: false,
          error: { kind: 'duplicate_reference', message: 'Duplicate idempotency key' },
        };
      }
      if (retry.value!.status === 'COMPLETED') {
        return {
          success: true,
          data: retry.value!.result,
          idempotent: true,
        };
      }
      return {
        success: false,
        error: { kind: 'conflict', message: 'Request already in progress' },
      };
    }

    const result: Result<Transaction, Error> =
      await this.processWompiPaymentUseCase.execute({
        transactionId: id,
        wompiGateway: undefined as any,
      });

    if (result.isErr()) {
      await this.idempotencyRepository.complete(key, {
        success: false,
        error: { kind: (result.error as { kind?: string })?.kind ?? 'error', message: result.error.message },
      });
      const e = result.error as unknown as { kind: string; message: string };
      return {
        success: false,
        error: { kind: e.kind, message: e.message },
      };
    }

    const responseData = {
      success: true,
      data: {
        id: result.value.id,
        reference: result.value.reference,
        status: result.value.status,
        updatedAt: result.value.updatedAt,
      },
    };

    await this.idempotencyRepository.complete(key, responseData);

    return responseData;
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
