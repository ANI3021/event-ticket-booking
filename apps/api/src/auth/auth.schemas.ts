import { z } from 'zod';

const email = z.string('Email is required').trim().toLowerCase().pipe(z.email('Enter a valid email').max(254));

export const registerSchema = z.object({
  name: z.string('Name is required').trim().min(1, 'Name is required').max(100),
  email,
  password: z.string('Password is required').min(8, 'Password must be at least 8 characters').max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;
