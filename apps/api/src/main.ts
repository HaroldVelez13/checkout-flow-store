import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';
import { buildSwaggerDocument } from './config/swagger.config.js';
import { setupSecurity } from './config/security.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  setupSecurity(app);
  buildSwaggerDocument(app);

  app.setGlobalPrefix('api', { exclude: ['docs', 'api/docs'] });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
