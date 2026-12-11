import { BadRequestException, Body, Query, type PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';

/** Parses input with a Zod schema and reports every invalid field with a readable message. */
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value ?? {});
    if (result.success) return result.data;

    throw new BadRequestException({
      statusCode: 400,
      message: 'Validation failed',
      errors: result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
    });
  }
}

/** Request body checked against a schema. */
export const ValidBody = (schema: ZodType) => Body(new ZodValidationPipe(schema));

/** Query string checked against a schema. */
export const ValidQuery = (schema: ZodType) => Query(new ZodValidationPipe(schema));
