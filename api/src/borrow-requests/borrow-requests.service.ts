import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  calculateOverdueFine(dueDate: Date, returnDate: Date, dailyRate = 50): number {
    const msPerDay = 1000 * 60 * 60 * 24;
    const diffTime = returnDate.getTime() - dueDate.getTime();
    if (diffTime <= 0) return 0;
    const overdueDays = Math.ceil(diffTime / msPerDay);
    return overdueDays * dailyRate;
  }
}
