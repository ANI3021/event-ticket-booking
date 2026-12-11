import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AdminOnly } from '../auth/access.decorators.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { createEventSchema, searchEventsSchema, type CreateEventInput, type EventFilters } from './events.schemas.js';
import { EventsService } from './events.service.js';

@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Post()
  @AdminOnly()
  create(@Body(new ZodValidationPipe(createEventSchema)) input: CreateEventInput) {
    return this.events.create(input);
  }

  @Get()
  findUpcoming() {
    return this.events.findUpcoming();
  }

  @Get('search')
  search(@Query(new ZodValidationPipe(searchEventsSchema)) filters: EventFilters) {
    return this.events.findUpcoming(filters);
  }
}
