import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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

  findByUser(userId: string): Promise<Booking[]> {
    return this.bookings.findByUser(userId);
  }

  async cancel(userId: string, bookingId: string): Promise<Booking> {
    const found = await this.bookings.findById(bookingId);
    if (!found) throw new NotFoundException('Booking not found');

    const { userId: ownerId, ...booking } = found;
    if (ownerId !== userId) throw new ForbiddenException('You can only cancel your own bookings');
    if (booking.status === 'cancelled') throw new ConflictException('This booking is already cancelled');
    if (booking.event.startsAt <= this.clock.now()) throw new ConflictException('This event has already started');

    // Two requests can pass the checks above together; the database lets only one of them win.
    if (!(await this.bookings.cancel(bookingId))) throw new ConflictException('This booking is already cancelled');
    return { ...booking, status: 'cancelled' };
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
