import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('critical library flows (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'e2e-test-secret';

    const users: Array<{ id: number; email: string; password: string; role: string; createdAt: Date }> = [
      {
        id: 1,
        email: 'librarian@example.com',
        password: await bcrypt.hash('library-pass', 10),
        role: 'LIBRARIAN',
        createdAt: new Date('2026-12-01T00:00:00Z'),
      },
    ];
    const book = { id: 5, title: 'Clean Water', author: 'A. Reader', genreId: 2 };
    const borrowRequests: Array<Record<string, unknown>> = [];
    const bookings: Array<Record<string, unknown>> = [];

    const prisma = {
      user: {
        create: vi.fn(async ({ data }: { data: { email: string; password: string } }) => {
          const user = {
            id: users.length + 1,
            email: data.email,
            password: data.password,
            role: 'PATRON',
            createdAt: new Date('2026-12-01T00:00:00Z'),
          };
          users.push(user);
          return { id: user.id, email: user.email, role: user.role, createdAt: user.createdAt };
        }),
        findUnique: vi.fn(async ({ where }: { where: { email: string } }) =>
          users.find((user) => user.email === where.email) ?? null),
      },
      book: {
        findUnique: vi.fn(async ({ where }: { where: { id: number } }) =>
          where.id === book.id ? book : null),
        findMany: vi.fn(async () => [book]),
        count: vi.fn(async () => 1),
      },
      borrowRequest: {
        create: vi.fn(async ({ data }: { data: { userId: number; bookId: number } }) => {
          const created = { id: borrowRequests.length + 1, ...data, status: 'PENDING', dueDate: null };
          borrowRequests.push(created);
          return { ...created, book };
        }),
        findUnique: vi.fn(async ({ where }: { where: { id: number } }) =>
          borrowRequests.find((borrow) => borrow.id === where.id) ?? null),
        findMany: vi.fn(async () => borrowRequests),
        update: vi.fn(async ({ where, data }: { where: { id: number }; data: Record<string, unknown> }) => {
          const borrow = borrowRequests.find((entry) => entry.id === where.id);
          Object.assign(borrow!, data);
          return borrow;
        }),
      },
      space: { findUnique: vi.fn(async ({ where }: { where: { id: number } }) =>
        where.id === 3 ? { id: 3, name: 'Study Room' } : null) },
      booking: {
        findFirst: vi.fn(async ({ where }: { where: {
          spaceId: number; startTime: { lt: Date }; endTime: { gt: Date };
        } }) => bookings.find((booking) =>
          booking.spaceId === where.spaceId &&
          (booking.startTime as Date) < where.startTime.lt &&
          (booking.endTime as Date) > where.endTime.gt) ?? null),
        create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const created = { id: bookings.length + 1, status: 'CONFIRMED', ...data };
          bookings.push(created);
          return created;
        }),
        findMany: vi.fn(async () => bookings),
      },
    };

    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('registers and logs in a patron, then enforces librarian permissions across borrow and booking flows', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'PATRON@example.com', password: 'patron-pass', role: 'LIBRARIAN' })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({ email: 'patron@example.com', role: 'PATRON' });
        expect(body).not.toHaveProperty('password');
      });

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'patron@example.com', password: 'wrong-pass' })
      .expect(401);

    const patronLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'patron@example.com', password: 'patron-pass' })
      .expect(200);
    const patronToken = patronLogin.body.accessToken as string;

    const librarianLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'librarian@example.com', password: 'library-pass' })
      .expect(200);
    const librarianToken = librarianLogin.body.accessToken as string;

    await request(app.getHttpServer()).get('/books?page=2&limit=1').expect(200).expect(({ body }) => {
      expect(body.meta).toEqual({ total: 1, page: 2, limit: 1, totalPages: 1 });
    });

    await request(app.getHttpServer()).post('/borrow-requests').send({ bookId: 5 }).expect(401);
    const borrowed = await request(app.getHttpServer())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId: 5 })
      .expect(201);
    expect(borrowed.body).toMatchObject({ userId: 2, bookId: 5, status: 'PENDING' });

    await request(app.getHttpServer())
      .patch('/borrow-requests/1')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ status: 'RETURNED' })
      .expect(403);

    const returned = await request(app.getHttpServer())
      .patch('/borrow-requests/1')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'RETURNED', dueDate: '2026-12-10T12:00:00Z', returnedAt: '2026-12-11T13:00:00Z' })
      .expect(200);
    expect(returned.body).toMatchObject({ status: 'RETURNED', fineAmount: 2 });

    const booking = {
      date: '2026-12-12',
      startTime: '2026-12-12T10:00:00Z',
      endTime: '2026-12-12T11:00:00Z',
      spaceId: 3,
    };
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send(booking)
      .expect(201);
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send(booking)
      .expect(409);
  });
});
