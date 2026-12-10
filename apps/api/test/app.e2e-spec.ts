import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../app.module.js';

describe('Application e2e', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /products', () => {
    it('should return products', async () => {
      const response = await request(app.getHttpServer())
        .get('/products')
        .expect(200);

      expect(response.body.success).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('POST /transactions validation', () => {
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
});
