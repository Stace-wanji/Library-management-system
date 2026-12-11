import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('books')
export class BooksController {
  private books = [
    { id: 1, title: 'Clean Code', author: 'Robert C. Martin', availableCopies: 3 },
  ];

  @Get()
  findAll() {
    return this.books;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  @Post()
  create(@Body() body: any) {
    const created = { id: this.books.length + 1, ...body };
    this.books.push(created);
    return created;
  }
}
