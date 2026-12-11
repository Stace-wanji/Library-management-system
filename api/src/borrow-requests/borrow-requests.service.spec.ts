import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  it('returns 0 fine when returned on or before due date', () => {
    const due = new Date('2026-12-10T12:00:00Z');
    const returned = new Date('2026-12-10T10:00:00Z');
    expect(service.calculateOverdueFine(due, returned)).toBe(0);
  });

  it('calculates overdue fine accurately for late returns', () => {
    const due = new Date('2026-12-10T12:00:00Z');
    const returned = new Date('2026-12-13T12:00:00Z');
    expect(service.calculateOverdueFine(due, returned, 50)).toBe(150);
  });
});
