import { IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsUUID()
  bookId: string;

  @IsOptional()
  @IsUUID()
  userId?: string; // Optional if extracted from authenticated req.user

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  loanDays?: number = 14;

  @IsOptional()
  @IsString()
  notes?: string;
}
