import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(userId: number, bookId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException('Book not found');

    const existing = await this.prisma.review.findUnique({
      where: { userId_bookId: { userId, bookId } },
    });
    if (existing) {
      throw new ConflictException('You have already reviewed this book');
    }

    return this.prisma.review.create({
      data: {
        rating: dto.rating,
        comment: dto.comment,
        userId,
        bookId,
      },
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async getBookReviews(bookId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const averageRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
        : 0;

    return {
      averageRating,
      totalReviews: reviews.length,
      reviews,
    };
  }
}
