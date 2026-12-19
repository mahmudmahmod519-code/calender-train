import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { join } from 'node:path';
import { AppModule } from './../src/app.module.js';

describe('Admin app (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    app.setBaseViewsDir(join(process.cwd(), 'views'));
    app.setViewEngine('ejs');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/ (GET) renders the admin login page', async () => {
    const response = await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/);

    expect(response.text).toContain('تسجيل الدخول');
  });

  it('/dashboard (GET) renders the admin dashboard', async () => {
    await request(app.getHttpServer())
      .get('/dashboard')
      .expect(200)
      .expect('Content-Type', /html/);
  });

  it('/schedule (GET) is public and returns the weekly schedule', async () => {
    const response = await request(app.getHttpServer())
      .get('/schedule')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });

  it('/subscriptions (GET) requires an admin token', async () => {
    await request(app.getHttpServer()).get('/subscriptions').expect(401);
  });

  it('/subscriptions (PUT/DELETE) requires an admin token', async () => {
    await request(app.getHttpServer())
      .put('/subscriptions/some-id')
      .send({ price: 100 })
      .expect(401);
    await request(app.getHttpServer())
      .delete('/subscriptions/some-id')
      .expect(401);
  });
});
