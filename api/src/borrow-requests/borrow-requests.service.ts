import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto';
import { calculateFine, DEFAULT_DAILY_FINE_RATE } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${dto.bookId} not found`);
    }

    if (book.availableCopies < 1) {
      throw new ConflictException('No copies currently available for borrowing');
    }

    // Prevent duplicate active requests for the same book by the same user
    const existingActive = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED] },
      },
    });

    if (existingActive) {
      throw new ConflictException(
        'You already have an active or pending request for this book',
      );
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (dto.loanDays ?? 14));

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        status: BorrowStatus.PENDING,
        dueDate,
        notes: dto.notes,
      },
      include: {
        book: { select: { id: true, title: true, author: true, isbn: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { requestedAt: 'desc' },
      include: {
        book: { select: { id: true, title: true, author: true, availableCopies: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestedAt: 'desc' },
      include: {
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({
        where: { id },
        include: { book: true },
      });

      if (!request) {
        throw new NotFoundException(`BorrowRequest ${id} not found`);
      }

      let fineAmount = request.fineAmount;
      let returnedAt = request.returnedAt;
      let dueDate = dto.dueDate ? new Date(dto.dueDate) : request.dueDate;

      // Transitioning to APPROVED: decrement inventory & set due date if missing
      if (
        dto.status === BorrowStatus.APPROVED &&
        request.status !== BorrowStatus.APPROVED
      ) {
        if (request.book.availableCopies < 1) {
          throw new ConflictException('Cannot approve: no available copies left');
        }

        if (!dueDate) {
          dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + 14);
        }

        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      // Transitioning to RETURNED: calculate fine & restore inventory
      if (
        dto.status === BorrowStatus.RETURNED &&
        request.status !== BorrowStatus.RETURNED
      ) {
        if (request.status !== BorrowStatus.APPROVED && request.status !== BorrowStatus.OVERDUE) {
          throw new BadRequestException(
            'Only APPROVED or OVERDUE requests can be marked as RETURNED',
          );
        }

        returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
        const effectiveDueDate = dueDate ?? new Date();
        const rate = dto.ratePerDay ?? DEFAULT_DAILY_FINE_RATE;

        fineAmount = calculateFine(effectiveDueDate, returnedAt, rate);

        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          dueDate,
          returnedAt,
          fineAmount,
          notes: dto.notes ?? request.notes,
        },
        include: {
          book: { select: { id: true, title: true, author: true, availableCopies: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      });
    });
  }
}
