import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  const prisma = {
    space: { findUnique: vi.fn() },
    booking: { findFirst: vi.fn(), create: vi.fn() },
  };
  const service = new BookingsService(prisma as unknown as PrismaService);
  const dto = {
    date: '2026-12-10',
    startTime: '2026-12-10T10:00:00Z',
    endTime: '2026-12-10T11:00:00Z',
    spaceId: 4,
  };

  beforeEach(() => vi.clearAllMocks());

  it.each([
    { ...dto, date: 'bad date' },
    { ...dto, endTime: 'bad date' },
    { ...dto, endTime: dto.startTime },
    { ...dto, endTime: '2026-12-10T09:00:00Z' },
  ])('rejects invalid booking times before querying Prisma', async (invalidDto) => {
    await expect(service.create(9, invalidDto)).rejects.toThrow(BadRequestException);
    expect(prisma.space.findUnique).not.toHaveBeenCalled();
  });

  it('rejects a missing space', async () => {
    prisma.space.findUnique.mockResolvedValue(null);

    await expect(service.create(9, dto)).rejects.toThrow(NotFoundException);
    expect(prisma.booking.findFirst).not.toHaveBeenCalled();
  });

  it('rejects a confirmed booking whose times overlap', async () => {
    prisma.space.findUnique.mockResolvedValue({ id: 4 });
    prisma.booking.findFirst.mockResolvedValue({ id: 2 });

    await expect(service.create(9, dto)).rejects.toThrow(ConflictException);
    expect(prisma.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 4,
        status: 'CONFIRMED',
        startTime: { lt: new Date(dto.endTime) },
        endTime: { gt: new Date(dto.startTime) },
      },
    });
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates a booking when the overlap query finds no conflict', async () => {
    const created = { id: 3, userId: 9, spaceId: 4 };
    prisma.space.findUnique.mockResolvedValue({ id: 4 });
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue(created);

    await expect(service.create(9, dto)).resolves.toEqual(created);
    expect(prisma.booking.create).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        date: new Date(dto.date),
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        spaceId: 4,
        userId: 9,
      },
    }));
  });
});
