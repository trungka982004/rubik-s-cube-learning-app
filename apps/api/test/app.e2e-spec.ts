import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

const runDbSuite = process.env.RUN_DB_E2E === 'true';

describe('CubiLingo API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DATABASE_URL ??=
      'postgresql://cubilingo:cubilingo_dev_pass@localhost:5433/cubilingo_test?schema=public';
    process.env.FRONTEND_URL ??= 'http://localhost:3000';
    process.env.JWT_ACCESS_SECRET ??= 'e2e-access-secret-minimum-32-characters-long';
    process.env.JWT_REFRESH_SECRET ??= 'e2e-refresh-secret-minimum-32-characters-long';
    if (!runDbSuite) {
      process.env.SKIP_DB_CONNECT = 'true';
    }

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/docs.json serves valid OpenAPI 3 specification', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs.json').expect(200);
    expect(res.body.openapi).toMatch(/^3\./);
    expect(res.body.paths['/api/v1/auth/register']).toBeDefined();
    expect(res.body.paths['/api/v1/solves/stats']).toBeDefined();
    expect(res.body.paths['/api/v1/leaderboard/weekly']).toBeDefined();
  });

  it('POST /api/v1/auth/register returns 400 structured Zod validation envelope on bad input', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'not-an-email', username: 'x', password: '123' })
      .expect(400);

    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  (runDbSuite ? describe : describe.skip)('Full PostgreSQL E2E Flow (RUN_DB_E2E=true)', () => {
    const testEmail = `e2e_${Date.now()}@cubilingo.test`;
    const testUsername = `cuber_${Date.now()}`.slice(0, 24);
    let cookies: string[] = [];

    it('GET /health reports database connected', async () => {
      const res = await request(app.getHttpServer()).get('/health').expect(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.database).toBe('connected');
    });

    it('registers -> fetches /auth/me -> completes onboarding -> records solve -> rotates refresh -> logs out', async () => {
      try {
        const reg = await request(app.getHttpServer())
          .post('/api/v1/auth/register')
          .send({
            email: testEmail,
            username: testUsername,
            password: 'SuperSecurePassword123!',
          })
          .expect(201);

        expect(reg.body.user.email).toBe(testEmail);
        const setCookieHeader = reg.headers['set-cookie'];
        cookies = Array.isArray(setCookieHeader)
          ? setCookieHeader
          : setCookieHeader
            ? [setCookieHeader]
            : [];
        expect(cookies.some((c) => c.startsWith('access_token='))).toBe(true);
        expect(cookies.some((c) => c.startsWith('refresh_token='))).toBe(true);

        const me = await request(app.getHttpServer())
          .get('/api/v1/auth/me')
          .set('Cookie', cookies)
          .expect(200);
        expect(me.body.user.username).toBe(testUsername);

        await request(app.getHttpServer())
          .patch('/api/v1/users/me/onboarding')
          .set('Cookie', cookies)
          .send({
            experienceLevel: 'beginner',
            dailyGoalMinutes: 15,
            cubeTheme: 'standard',
            notificationsEnabled: true,
          })
          .expect(200);

        const solve = await request(app.getHttpServer())
          .post('/api/v1/solves')
          .set('Cookie', cookies)
          .send({
            cubeType: '3x3',
            timeMs: 14_320,
            scramble: "R U R' U' F' U F",
            penalty: 'none',
            inspectionUsed: true,
          })
          .expect(201);
        expect(solve.body.solve.effectiveTimeMs).toBe(14_320);

        const refreshed = await request(app.getHttpServer())
          .post('/api/v1/auth/refresh')
          .set('Cookie', cookies)
          .expect(200);
        expect(refreshed.body.accessToken).toBeTruthy();

        await request(app.getHttpServer())
          .post('/api/v1/auth/logout')
          .set('Cookie', cookies)
          .expect(200);
      } finally {
        const prisma = app.get(PrismaService);
        await prisma.user.deleteMany({ where: { email: testEmail } });
      }
    });
  });
});
