import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { isUniqueViolation } from '../database/unique-violation.js';
import { EventsRepository, type Event } from './events.repository.js';
import type { CreateEventInput, EventFilters, UpdateEventInput } from './events.schemas.js';

@Injectable()
export class EventsService {
  constructor(
    private readonly events: EventsRepository,
    private readonly clock: Clock,
  ) {}

  findUpcoming(filters?: EventFilters): Promise<Event[]> {
    return this.events.findUpcoming(this.clock.now(), filters);
  }

  async create(input: CreateEventInput): Promise<Event> {
    this.assertInFuture(input.startsAt);
    return this.withUniqueCode(input.code, () => this.events.create(input));
  }

  async update(id: string, changes: UpdateEventInput): Promise<Event> {
    if (changes.startsAt) this.assertInFuture(changes.startsAt);
    return this.found(await this.withUniqueCode(changes.code, () => this.events.update(id, changes)));
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    return this.found(await this.events.addSeats(id, seats));
  }

  async delete(id: string): Promise<void> {
    const outcome = await this.events.delete(id, this.clock.now());
    if (outcome === 'not-found') throw new NotFoundException('Event not found');
    if (outcome === 'has-bookings') {
      throw new ConflictException('This event has confirmed bookings and cannot be deleted');
    }
  }

  private assertInFuture(startsAt: Date): void {
    if (startsAt <= this.clock.now()) throw new BadRequestException('The event must start in the future');
  }

  private found(event: Event | undefined): Event {
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  /** Relies on the database constraint, so two admins saving the same code at once cannot both succeed. */
  private async withUniqueCode<T>(code: string | undefined, save: () => Promise<T>): Promise<T> {
    try {
      return await save();
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException(`Event code ${code} is already in use`);
      throw error;
    }
  }
}
