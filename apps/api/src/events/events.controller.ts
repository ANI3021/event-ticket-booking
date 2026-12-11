import { Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { AdminOnly } from '../auth/access.decorators.js';
import { ValidBody, ValidQuery } from '../common/zod-validation.pipe.js';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
  type AddSeatsInput,
  type CreateEventInput,
  type EventFilters,
  type UpdateEventInput,
} from './events.schemas.js';
import { EventsService } from './events.service.js';

@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  findUpcoming() {
    return this.events.findUpcoming();
  }

  @Get('search')
  search(@ValidQuery(searchEventsSchema) filters: EventFilters) {
    return this.events.findUpcoming(filters);
  }

  @Post()
  @AdminOnly()
  create(@ValidBody(createEventSchema) input: CreateEventInput) {
    return this.events.create(input);
  }

  @Put(':id')
  @AdminOnly()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @ValidBody(updateEventSchema) changes: UpdateEventInput,
  ) {
    return this.events.update(id, changes);
  }

  @Delete(':id')
  @AdminOnly()
  @HttpCode(204)
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.events.delete(id);
  }

  @Post(':id/add-seats')
  @AdminOnly()
  @HttpCode(200)
  addSeats(@Param('id', ParseUUIDPipe) id: string, @ValidBody(addSeatsSchema) { seats }: AddSeatsInput) {
    return this.events.addSeats(id, seats);
  }
}
