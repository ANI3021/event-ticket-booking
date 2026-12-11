import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { EventsRepository } from '../events/events.repository.js';
import { BookingsRepository, type Booking } from './bookings.repository.js';

@Injectable()
export class BookingsService {
  constructor(
    private readonly bookings: BookingsRepository,
    private readonly events: EventsRepository,
    private readonly clock: Clock,
  ) {}

  async book(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const now = this.clock.now();
    const booking = await this.bookings.book({ userId, eventId, tickets, now });
    return booking ?? this.explainRefusal(eventId, now);
  }

  /** Works out which rule stopped the booking, to give a clear error. */
  private async explainRefusal(eventId: string, now: Date): Promise<never> {
    const event = await this.events.findById(eventId);
    if (!event) throw new NotFoundException('Event not found');
    if (event.startsAt <= now) throw new ConflictException('This event has already started');
    if (event.seatsAvailable === 0) throw new ConflictException('This event is sold out');
    const left = event.seatsAvailable;
    throw new ConflictException(left === 1 ? 'Only 1 seat is left' : `Only ${left} seats are left`);
  }
}
