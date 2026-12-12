import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import {
  ValidationPipe,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';
import { buildSwaggerDocument } from './config/swagger.config.js';
import { setupSecurity } from './config/security.config.js';

const logger = new Logger('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: false,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors) => {
        const msgs = errors.map((e) => ({
          property: e.property,
          constraints: e.constraints,
          value: e.value,
        }));
        logger.error(
          '[ValidationPipe] 400 ERRORS',
          JSON.stringify(msgs, null, 2),
        );
        return new BadRequestException({
          message: 'Validation failed',
          errors: msgs,
        });
      },
    }),
  );

  setupSecurity(app);
  buildSwaggerDocument(app);

  app.setGlobalPrefix('api', { exclude: ['docs', 'api/docs'] });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
