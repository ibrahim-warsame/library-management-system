import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto, UpdateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const FINE_RATE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { user: { select: { id: true, email: true, role: true } }, book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException(`Book ${dto.bookId} not found`);

    return this.prisma.borrowRequest.create({
      data: { userId, bookId: dto.bookId },
      include: { book: true },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : request.dueDate;
    const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.dueDate !== undefined && { dueDate }),
        ...(dto.status === BorrowStatus.RETURNED && {
          returnedAt,
          fineAmount: dueDate ? calculateFine(dueDate, returnedAt, FINE_RATE_PER_DAY) : 0,
        }),
      },
      include: { user: { select: { id: true, email: true, role: true } }, book: true },
    });
  }
}
