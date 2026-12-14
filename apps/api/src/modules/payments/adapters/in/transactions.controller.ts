import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Inject,
  NotFoundException,
  Headers,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Request } from 'express';

const payLogger = new Logger('TransactionsController');
import { CreateTransactionUseCase } from '../../application/create-transaction.use-case.js';
import { ProcessWompiPaymentUseCase } from '../../application/process-payment.use-case.js';
import { TRANSACTION_REPOSITORY, TransactionRepository } from '../../domain/ports.js';
import { CreateTransactionDto } from './http/dto/create-transaction.dto.js';
import { ProcessPaymentDto } from './http/dto/process-payment.dto.js';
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
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: TransactionRepository,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiResponse({ status: 201, description: 'Transaction created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error or business rule violation' })
  async createTransaction(
    @Body() dto: CreateTransactionDto,
    @Headers('idempotency-key') idempotencyKey?: string,
    @Req() req?: Request,
  ) {
    const payload = JSON.stringify({
      productId: dto.productId,
      quantity: dto.quantity,
      customerName: dto.customer.name,
      customerEmail: dto.customer.email,
      acceptanceToken: dto.acceptanceToken?.slice(0, 20),
      cardToken: dto.cardToken ? dto.cardToken.slice(-4) : undefined,
      idempotencyKey,
      ip: req?.ip,
    });
    payLogger.log(
      `POST /transactions payload (${payload.length} chars): ${payload.slice(0, 800)}`,
    );
    const result = await this.createTransactionUseCase.execute({
      productId: dto.productId,
      quantity: dto.quantity,
      customerName: dto.customer.name,
      customerEmail: dto.customer.email,
      customerPhone: dto.customer.phone,
      customerAddress: dto.customer.address,
      customerCity: dto.customer.city,
      customerDepartamento: dto.customer.departamento,
      deliveryAddress: dto.delivery.address,
      deliveryCity: dto.delivery.city,
      deliveryDepartamento: dto.delivery.departamento,
      acceptanceToken: dto.acceptanceToken,
      cardToken: dto.cardToken,
      idempotencyKey: idempotencyKey ?? undefined,
      ip: req?.ip ?? undefined,
      cardNumberLast4: dto.cardToken ? dto.cardToken.slice(-4) : undefined,
    });
    if (result.isErr()) {
      const e = result.error as unknown as { kind: string; message: string };
      return { success: false, error: { kind: e.kind, message: e.message } };
    }
    const transaction = result.value as Transaction;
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
      },
    };
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Process payment for a transaction' })
  @ApiResponse({ status: 200, description: 'Payment processed successfully' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async processPayment(
    @Param('id') id: string,
    @Body() dto: ProcessPaymentDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    payLogger.log(
      `POST /transactions/${id}/pay payload: cardToken=${dto.cardToken ? dto.cardToken.slice(-4) : 'none'}, installments=${dto.installments}`,
    );
    const result = await this.processWompiPaymentUseCase.execute({
      transactionId: id,
      cardToken: dto.cardToken,
      idempotencyKey: idempotencyKey ?? undefined,
    });
    if (result.isErr()) {
      const e = result.error as unknown as { kind: string; message: string };
      return { success: false, error: { kind: e.kind, message: e.message } };
    }
    const transaction = result.value as Transaction;
    return {
      success: true,
      data: {
        id: transaction.id,
        reference: transaction.reference,
        status: transaction.status,
        updatedAt: transaction.updatedAt,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a transaction by ID' })
  @ApiResponse({ status: 200, description: 'Transaction found' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransaction(@Param('id') id: string) {
    const result = await this.transactionRepository.findById(id);
    if (result.isErr()) throw new NotFoundException(result.error.message);
    const transaction = result.value;
    if (!transaction) throw new NotFoundException('Transaction not found');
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
  @ApiResponse({ status: 200, description: 'Transaction found' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransactionByReference(@Param('reference') reference: string) {
    const result = await this.transactionRepository.findByReference(reference);
    if (result.isErr()) throw new NotFoundException(result.error.message);
    const transaction = result.value;
    if (!transaction) throw new NotFoundException('Transaction not found');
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
