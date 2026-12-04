import { NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

describe('BorrowRequestsService', () => {
  const prisma = {
    book: { findUnique: vi.fn() },
    borrowRequest: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  };
  const service = new BorrowRequestsService(prisma as unknown as PrismaService);

  beforeEach(() => vi.clearAllMocks());

  it('rejects requests for a missing book', async () => {
    prisma.book.findUnique.mockResolvedValue(null);

    await expect(service.create(7, { bookId: 12 })).rejects.toThrow(NotFoundException);
    expect(prisma.borrowRequest.create).not.toHaveBeenCalled();
  });

  it('creates a request for the signed-in user and selected book', async () => {
    const created = { id: 3, userId: 7, bookId: 12, status: BorrowStatus.PENDING };
    prisma.book.findUnique.mockResolvedValue({ id: 12 });
    prisma.borrowRequest.create.mockResolvedValue(created);

    await expect(service.create(7, { bookId: 12 })).resolves.toEqual(created);
    expect(prisma.borrowRequest.create).toHaveBeenCalledWith({
      data: { userId: 7, bookId: 12 },
      include: { book: true },
    });
  });

  it('rejects an update to a missing request', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue(null);

    await expect(service.update(3, { status: BorrowStatus.RETURNED })).rejects.toThrow(NotFoundException);
    expect(prisma.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('charges each started late day when a book is returned', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 3,
      status: BorrowStatus.APPROVED,
      dueDate: new Date('2026-12-10T12:00:00Z'),
    });
    prisma.borrowRequest.update.mockResolvedValue({ id: 3, status: BorrowStatus.RETURNED });

    await service.update(3, {
      status: BorrowStatus.RETURNED,
      returnedAt: '2026-12-11T13:00:00Z',
    });

    expect(prisma.borrowRequest.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 3 },
      data: {
        status: BorrowStatus.RETURNED,
        dueDate: new Date('2026-12-10T12:00:00Z'),
        returnedAt: new Date('2026-12-11T13:00:00Z'),
        fineAmount: 2,
        book: { update: { availableCopies: { increment: 1 } } },
      },
    }));
  });

  it('sets a 14-day due date and takes a copy out of stock when a request is approved', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 4,
      status: BorrowStatus.PENDING,
      dueDate: null,
      book: { availableCopies: 2 },
    });
    prisma.borrowRequest.update.mockResolvedValue({ id: 4 });

    const before = Date.now();
    await service.update(4, { status: BorrowStatus.APPROVED });

    const { data } = prisma.borrowRequest.update.mock.calls.at(-1)![0];
    const days = (data.dueDate.getTime() - before) / (24 * 60 * 60 * 1000);
    expect(days).toBeGreaterThan(13.99);
    expect(days).toBeLessThan(14.01);
    expect(data.book).toEqual({ update: { availableCopies: { decrement: 1 } } });
  });

  it('refuses to approve a request when no copies are available', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 5,
      status: BorrowStatus.PENDING,
      dueDate: null,
      book: { availableCopies: 0 },
    });

    await expect(service.update(5, { status: BorrowStatus.APPROVED })).rejects.toThrow(
      'No copies of this book are currently available',
    );
  });

  it('charges no fine without a due date and does not mark an approval as returned', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({ id: 3, dueDate: null });
    prisma.borrowRequest.update.mockResolvedValue({ id: 3 });

    await service.update(3, {
      status: BorrowStatus.RETURNED,
      returnedAt: '2026-12-11T13:00:00Z',
    });
    expect(prisma.borrowRequest.update).toHaveBeenLastCalledWith(expect.objectContaining({
      data: expect.objectContaining({ fineAmount: 0 }),
    }));

    await service.update(3, { status: BorrowStatus.APPROVED, dueDate: '2026-12-20T00:00:00Z' });
    expect(prisma.borrowRequest.update).toHaveBeenLastCalledWith(expect.objectContaining({
      data: { status: BorrowStatus.APPROVED, dueDate: new Date('2026-12-20T00:00:00Z') },
    }));
  });
});
