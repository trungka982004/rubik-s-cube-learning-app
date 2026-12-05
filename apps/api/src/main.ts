import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import type { AppEnv } from './config/env.schema';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const configService = app.get(ConfigService<AppEnv, true>);
  const port = configService.get('PORT', { infer: true });

  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`CubiLingo API listening on http://localhost:${port}/api/v1`);
  logger.log(`Health check: http://localhost:${port}/health`);
  logger.log(`Scalar API Docs: http://localhost:${port}/api/docs`);
  logger.log(`OpenAPI JSON: http://localhost:${port}/api/docs.json`);
}

bootstrap();
