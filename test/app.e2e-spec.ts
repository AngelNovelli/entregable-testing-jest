import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('NotebooksController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/notebooks (GET) debería retornar un array de notebooks', async () => {
    await request(app.getHttpServer())
      .post('/notebooks')
      .send({ title: 'Testeo GET', content: 'Content' }); //agrego una notebook para asegurar que el array no se encuentre vacío.

    const res = await request(app.getHttpServer())
      .get('/notebooks')
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true); //verifico que es un array.
    expect(res.body.length).toBeGreaterThan(0); //verifico que no este vacío.
  });

  it('/notebooks (POST) debería retornar un notebook creado', async () => {
    const res = await request(app.getHttpServer())
      .post('/notebooks')
      .send({ title: 'Notebook E2E', content: 'Content E2E' })
      .expect(201);
    expect(res.body).toEqual({ id: expect.any(Number), title: 'Notebook E2E', content: 'Content E2E' });
  });

  it('/notebooks (POST) debería retornar un error', () => {
    return request(app.getHttpServer())
      .post('/notebooks')
      .send({ content: 'Content E2E' }) //lo envio sin el título para que falle
      .expect(400)
      .expect({ statusCode: 400, message: 'Error creating notebook' });
  });
});
