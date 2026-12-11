import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/access.decorators.js';
import type { PublicUser } from '../auth/auth.types.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { bookTicketsSchema, type BookTicketsInput } from './bookings.schemas.js';
import { BookingsService } from './bookings.service.js';

@Controller()
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post('events/:id/book')
  book(
    @CurrentUser() user: PublicUser,
    @Param('id', ParseUUIDPipe) eventId: string,
    @Body(new ZodValidationPipe(bookTicketsSchema)) { tickets }: BookTicketsInput,
  ) {
    return this.bookings.book(user.id, eventId, tickets);
  }
}
