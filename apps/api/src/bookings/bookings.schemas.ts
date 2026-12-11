import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .number('Number of tickets is required')
    .int('Tickets must be a whole number')
    .min(1, 'Book at least 1 ticket')
    .max(2_147_483_647),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
