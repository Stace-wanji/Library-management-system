import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;

  const mockPrisma = {
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: BookingsService,
          useFactory: () => new BookingsService(mockPrisma as unknown as PrismaService),
        },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    jest.clearAllMocks();
  });

  it('throws ConflictException when an overlapping booking exists', async () => {
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: 1,
      spaceId: 2,
      date: '2026-12-15',
      startTime: '10:00',
      endTime: '12:00',
    });

    await expect(
      service.createBooking(1, {
        spaceId: 2,
        date: '2026-12-15',
        startTime: '11:00',
        endTime: '13:00',
      }),
    ).rejects.toThrow(ConflictException);

    expect(mockPrisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates a booking when the time slot is free', async () => {
    mockPrisma.booking.findFirst.mockResolvedValue(null);
    mockPrisma.booking.create.mockResolvedValue({ id: 99, spaceId: 2 });

    const result = await service.createBooking(1, {
      spaceId: 2,
      date: '2026-12-15',
      startTime: '14:00',
      endTime: '16:00',
    });

    expect(result).toEqual({ id: 99, spaceId: 2 });
    expect(mockPrisma.booking.create).toHaveBeenCalledTimes(1);
  });
});
