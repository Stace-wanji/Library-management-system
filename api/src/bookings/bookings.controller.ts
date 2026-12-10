import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Roles, RolesGuard } from '../common/guards/roles.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(@Req() req: any, @Body() dto: CreateBookingDto) {
    const userId = req.user?.id || dto.userId;
    if (!userId) {
      throw new BadRequestException('Authenticated user ID or userId in body is required');
    }
    return this.bookingsService.create(userId, dto);
  }

  @Get('spaces')
  async getSpaces() {
    return this.bookingsService.findSpaces();
  }

  @Get()
  @Roles('LIBRARIAN', 'ADMIN')
  async findAll(
    @Query('spaceId') spaceId?: string,
    @Query('date') date?: string,
  ) {
    return this.bookingsService.findAll(spaceId, date);
  }

  @Patch(':id/cancel')
  @Roles('LIBRARIAN', 'ADMIN')
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingsService.cancel(id);
  }
}
