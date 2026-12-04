import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from './books.service.js';

describe('BooksService', () => {
  const prisma = {
    book: {
      findMany: vi.fn(), count: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(),
    },
    genre: { findUnique: vi.fn() },
  };
  const service = new BooksService(prisma as unknown as PrismaService);
  const dto = { title: 'Clean Water', author: 'A. Reader', isbn: '9780000000001', totalCopies: 3, genreId: 2 };

  beforeEach(() => vi.clearAllMocks());

  it('applies search, genre, pagination, and the same filter to the total count', async () => {
    prisma.book.findMany.mockResolvedValue([{ id: 11 }]);
    prisma.book.count.mockResolvedValue(21);

    await expect(service.findAll('2', 'water', '2', '5')).resolves.toEqual({
      data: [{ id: 11 }],
      meta: { total: 21, page: 2, limit: 5, totalPages: 5 },
    });
    const where = {
      genreId: 2,
      OR: [
        { title: { contains: 'water', mode: 'insensitive' } },
        { author: { contains: 'water', mode: 'insensitive' } },
      ],
    };
    expect(prisma.book.findMany).toHaveBeenCalledWith(expect.objectContaining({ where, skip: 5, take: 5 }));
    expect(prisma.book.count).toHaveBeenCalledWith({ where });
  });

  it('caps page size at 100', async () => {
    prisma.book.findMany.mockResolvedValue([]);
    prisma.book.count.mockResolvedValue(0);

    await service.findAll(undefined, undefined, '1', '999');
    expect(prisma.book.findMany).toHaveBeenCalledWith(expect.objectContaining({ take: 100, skip: 0 }));
  });

  it('rejects a missing book or genre', async () => {
    prisma.book.findUnique.mockResolvedValue(null);
    prisma.genre.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    expect(prisma.book.create).not.toHaveBeenCalled();
  });

  it('sets available copies equal to total copies for a new book', async () => {
    prisma.genre.findUnique.mockResolvedValue({ id: 2 });
    prisma.book.create.mockResolvedValue({ id: 11, ...dto, availableCopies: 3 });

    await service.create(dto);
    expect(prisma.book.create).toHaveBeenCalledWith(expect.objectContaining({
      data: { ...dto, description: '', availableCopies: 3 },
    }));
  });

  it('preserves the number of checked-out copies when the total changes', async () => {
    prisma.book.findUnique.mockResolvedValue({ id: 11, totalCopies: 5, availableCopies: 2 });
    prisma.book.update.mockResolvedValue({ id: 11, totalCopies: 4, availableCopies: 1 });

    await service.update(11, { totalCopies: 4 });
    expect(prisma.book.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 11 },
      data: { totalCopies: 4, availableCopies: 1 },
    }));
  });

  it('rejects reducing total copies below the checked-out count', async () => {
    prisma.book.findUnique.mockResolvedValue({ id: 11, totalCopies: 5, availableCopies: 2 });

    await expect(service.update(11, { totalCopies: 2 })).rejects.toThrow(BadRequestException);
    expect(prisma.book.update).not.toHaveBeenCalled();
  });

  it('turns a unique ISBN violation into a conflict response', async () => {
    prisma.genre.findUnique.mockResolvedValue({ id: 2 });
    prisma.book.create.mockRejectedValue(new Prisma.PrismaClientKnownRequestError('Duplicate ISBN', {
      code: 'P2002',
      clientVersion: '6.19.3',
    }));

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
  });
});
