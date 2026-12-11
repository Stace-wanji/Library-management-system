import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findAll(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.getBookReviews(bookId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() req: any,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.createReview(req.user.userId, bookId, dto);
  }
}
