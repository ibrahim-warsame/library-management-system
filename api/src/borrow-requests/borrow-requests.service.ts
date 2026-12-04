import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto, UpdateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const FINE_RATE_PER_DAY = 1;
const LOAN_PERIOD_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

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
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    const approving = dto.status === BorrowStatus.APPROVED && request.status === BorrowStatus.PENDING;
    const returning = dto.status === BorrowStatus.RETURNED && request.status === BorrowStatus.APPROVED;

    if (approving && request.book && request.book.availableCopies < 1) {
      throw new BadRequestException('No copies of this book are currently available');
    }

    const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
    // Approving a request starts a loan: default to a 14-day due date unless the librarian sets one.
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : (request.dueDate ?? (approving ? new Date(Date.now() + LOAN_PERIOD_DAYS * MS_PER_DAY) : null));

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dueDate && { dueDate }),
        ...(dto.status === BorrowStatus.RETURNED && {
          returnedAt,
          fineAmount: dueDate ? calculateFine(dueDate, returnedAt, FINE_RATE_PER_DAY) : 0,
        }),
        // Keep stock in step with the loan: take a copy out on approval, put it back on return.
        ...(approving && { book: { update: { availableCopies: { decrement: 1 } } } }),
        ...(returning && { book: { update: { availableCopies: { increment: 1 } } } }),
      },
      include: { user: { select: { id: true, email: true, role: true } }, book: true },
    });
  }
}
