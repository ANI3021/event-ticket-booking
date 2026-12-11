import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { isUniqueViolation } from '../database/unique-violation.js';
import { EventsRepository, type Event } from './events.repository.js';
import type { CreateEventInput, EventFilters } from './events.schemas.js';

@Injectable()
export class EventsService {
  constructor(
    private readonly events: EventsRepository,
    private readonly clock: Clock,
  ) {}

  async create(input: CreateEventInput): Promise<Event> {
    if (input.startsAt <= this.clock.now()) throw new BadRequestException('The event must start in the future');
    try {
      return await this.events.create(input);
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException(`Event code ${input.code} is already in use`);
      throw error;
    }
  }

  findUpcoming(filters?: EventFilters): Promise<Event[]> {
    return this.events.findUpcoming(this.clock.now(), filters);
  }
}
