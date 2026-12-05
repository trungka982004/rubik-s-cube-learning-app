import { dirname, join } from 'node:path';
import { type INestApplication, RequestMethod } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import cookieParser from 'cookie-parser';
import type { Request, Response } from 'express';
import helmet from 'helmet';
import { patchNestJsSwagger } from 'nestjs-zod';
import type { AppEnv } from './config/env.schema';

function patchSwaggerForZod(): void {
  const swaggerPkgPath = require.resolve('@nestjs/swagger/package.json');
  const factoryPath = join(dirname(swaggerPkgPath), 'dist', 'services', 'schema-object-factory');
  const mod = require(factoryPath) as {
    SchemaObjectFactory?: Parameters<typeof patchNestJsSwagger>[0];
  };
  patchNestJsSwagger(mod.SchemaObjectFactory);
}

export function configureApp(app: INestApplication): void {
  const configService = app.get(ConfigService<AppEnv, true>);
  const frontendUrl = configService.get('FRONTEND_URL', { infer: true });
  const allowedOrigins = frontendUrl
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const httpAdapter = app.getHttpAdapter();
  const instance = httpAdapter.getInstance();
  instance.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(cookieParser());

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: 'health', method: RequestMethod.GET }],
  });

  patchSwaggerForZod();

  const swaggerConfig = new DocumentBuilder()
    .setTitle("CubiLingo (Rubik's Learn) API")
    .setDescription(
      'REST API for CubiLingo — CFOP Curriculum, WCA 2x2-5x5 Speed Timer, Algorithm Gym, Achievements, Daily Quests, Gem Shop, and Weekly Leagues.'
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addCookieAuth('access_token')
    .build();

  const openApiDoc = SwaggerModule.createDocument(app, swaggerConfig);

  instance.get('/api/docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(openApiDoc);
  });

  instance.use(
    '/api/docs',
    apiReference({
      content: openApiDoc,
      theme: 'deepSpace',
    })
  );
}
