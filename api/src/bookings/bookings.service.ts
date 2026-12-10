import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      throw new BadRequestException('Invalid startTime or endTime format');
    }

    if (endTime <= startTime) {
      throw new BadRequestException('endTime must be strictly after startTime');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space || !space.isActive) {
      throw new NotFoundException('Study space not found or currently inactive');
    }

    // Server-side interval overlap check via Prisma findFirst
    const overlappingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        AND: [
          { startTime: { lt: endTime } },
          { endTime: { gt: startTime } },
        ],
      },
    });

    if (overlappingBooking) {
      throw new ConflictException(
        `Space "${space.name}" is already booked from ${overlappingBooking.startTime.toISOString()} to ${overlappingBooking.endTime.toISOString()}`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        startTime,
        endTime,
        purpose: dto.purpose,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: { select: { id: true, name: true, location: true, capacity: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAll(spaceId?: string, date?: string) {
    let dateFilter = {};
    if (date) {
      const dayStart = new Date(`${date}T00:00:00.000Z`);
      const dayEnd = new Date(`${date}T23:59:59.999Z`);
      dateFilter = {
        startTime: { gte: dayStart, lte: dayEnd },
      };
    }

    return this.prisma.booking.findMany({
      where: {
        ...(spaceId ? { spaceId } : {}),
        ...dateFilter,
      },
      orderBy: { startTime: 'asc' },
      include: {
        space: { select: { id: true, name: true, location: true, capacity: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async cancel(id: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Booking ${id} not found`);
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
    });
  }
}
