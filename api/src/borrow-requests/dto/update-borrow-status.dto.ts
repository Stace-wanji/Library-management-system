import { BorrowStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateBorrowStatusDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ratePerDay?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
