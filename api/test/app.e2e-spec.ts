import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Library Management System (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let patronToken: string;
  let librarianToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    patronToken = jwtService.sign({ sub: 101, email: 'patron@test.com', role: 'PATRON' });
    librarianToken = jwtService.sign({ sub: 102, email: 'admin@test.com', role: 'LIBRARIAN' });
  });

  afterAll(async () => {
    await app.close();
  });

  it('/books (POST) rejects unauthenticated users with 401', () => {
    return request(app.getHttpServer())
      .post('/books')
      .send({ title: 'Clean Code', author: 'Robert C. Martin' })
      .expect(401);
  });

  it('/books (POST) rejects PATRON role with 403 Forbidden', () => {
    return request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '9780132350884',
        publishedYear: 2008,
        genreId: 1,
      })
      .expect(403);
  });

  it('/books/:id/reviews (POST) rejects invalid rating (> 5) via ValidationPipe', () => {
    return request(app.getHttpServer())
      .post('/books/1/reviews')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ rating: 6, comment: 'Six stars!' })
      .expect(400);
  });
});
