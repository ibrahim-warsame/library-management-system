// Vercel entry point: builds the Nest app once per warm function instance and
// forwards every request to its underlying Express server. Local development
// still uses src/main.ts.
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

type Handler = (req: unknown, res: unknown) => unknown;
let server: Handler | undefined;

async function getServer(): Promise<Handler> {
  if (!server) {
    const app = await NestFactory.create(AppModule);
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    app.enableCors();
    await app.init();
    server = app.getHttpAdapter().getInstance() as Handler;
  }
  return server;
}

export default async function handler(req: unknown, res: unknown) {
  const instance = await getServer();
  return instance(req, res);
}
