import { Global, Injectable, Module } from '@nestjs/common';

/** The only source of "now", so tests can control time. */
@Injectable()
export class Clock {
  now(): Date {
    return new Date();
  }
}

@Global()
@Module({ providers: [Clock], exports: [Clock] })
export class ClockModule {}
