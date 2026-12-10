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
import { BorrowStatus } from '@prisma/client';
import { Roles, RolesGuard } from '../common/guards/roles.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto';

@Controller('borrow-requests')
@UseGuards(RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  async create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    const userId = req.user?.id || dto.userId;
    if (!userId) {
      throw new BadRequestException('Authenticated user ID or userId in body is required');
    }
    return this.borrowRequestsService.create(userId, dto);
  }

  @Get('me')
  async findMyRequests(@Req() req: any, @Query('userId') queryUserId?: string) {
    const userId = req.user?.id || queryUserId;
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }
    return this.borrowRequestsService.findByUser(userId);
  }

  @Get()
  @Roles('LIBRARIAN', 'ADMIN')
  async findAll(@Query('status') status?: BorrowStatus) {
    return this.borrowRequestsService.findAll(status);
  }

  @Patch(':id')
  @Roles('LIBRARIAN', 'ADMIN')
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBorrowStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}
