import { Module } from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service';

@Module({
  providers: [BorrowRequestsService],
  exports: [BorrowRequestsService],
})
export class BorrowRequestsModule {}
