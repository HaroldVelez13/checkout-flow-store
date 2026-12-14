import 'reflect-metadata';
import { err, ok, Result } from 'neverthrow';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { ValidationPipe } from '@nestjs/common';
import { TransactionsController } from '../transactions.controller.js';
import { ProductsController } from '../products.controller.js';
import { CreateTransactionUseCase } from '../../../application/create-transaction.use-case.js';
import { ProcessWompiPaymentUseCase } from '../../../application/process-payment.use-case.js';
import { IdempotencyService } from '../../../application/services/idempotency.service.js';
import {
  PRODUCT_REPOSITORY,
  TRANSACTION_REPOSITORY,
} from '../../../domain/ports.js';

const mockExecute = () => Promise.resolve(ok({}));
const mockRepo = {
  findAll: () => Promise.resolve(ok({ data: [], meta: { total: 0, page: 1, limit: 12, pages: 0, hasNext: false, hasPrev: false } })),
  findById: () => Promise.resolve(ok(null)),
  save: () => Promise.resolve(ok(undefined)),
  findByReference: () => Promise.resolve(ok(null)),
};

describe('Controllers (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController, ProductsController],
      providers: [
        {
          provide: CreateTransactionUseCase,
          useValue: {
            execute: mockExecute,
          },
        },
        {
          provide: ProcessWompiPaymentUseCase,
          useValue: {
            execute: mockExecute,
          },
        },
        {
          provide: PRODUCT_REPOSITORY,
          useValue: mockRepo,
        },
        {
          provide: TRANSACTION_REPOSITORY,
          useValue: mockRepo,
        },
        {
          provide: IdempotencyService,
          useValue: {
            checkExisting: () => ok(null),
            saveProcessing: () => ok(undefined),
            saveCompleted: () => ok(undefined),
            saveFailed: () => ok(undefined),
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /transactions', () => {
    it('should return 400 when validation fails', () => {
      return request(app.getHttpServer())
        .post('/transactions')
        .send({
          productId: 'not-a-uuid',
          quantity: 0,
          customerEmail: 'not-an-email',
          customerName: '',
          acceptanceToken: '',
        })
        .expect(400);
    });

    it('should return 400 when missing required fields', () => {
      return request(app.getHttpServer())
        .post('/transactions')
        .send({})
        .expect(400);
    });
  });

  describe('GET /products', () => {
    it('should return a response with success flag', async () => {
      const response = await request(app.getHttpServer())
        .get('/products')
        .expect(200);

      expect(response.body.success).toBeDefined();
      expect(Array.isArray(response.body.data.products)).toBe(true);
    });
  });
});
