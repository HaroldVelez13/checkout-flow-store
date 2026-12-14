import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

let appPromise: Promise<any> | null = null;

const getHandler = async () => {
  if (!appPromise) {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    app.enableCors({ origin: process.env.CORS_ORIGIN || '*' });
    await app.init();
    appPromise = app.getHttpAdapter().getInstance();
  }
  return appPromise;
};

export default async function handler(req: any, res: any) {
  const expressApp = await getHandler();
  expressApp(req, res);
}
