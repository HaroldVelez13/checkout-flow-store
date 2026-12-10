import { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { ThrottlerModule } from '@nestjs/throttler';

export function setupSecurity(app: INestApplication): void {
  app.use(helmet());
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? '*',
  });
}

export const throttlerConfig = ThrottlerModule.forRoot([
  { ttl: 60, limit: 100 },
]);
