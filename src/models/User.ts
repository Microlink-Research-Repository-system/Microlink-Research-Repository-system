import { z } from 'zod';

export const UserSchema = z.object({
  idNumber: z.string().min(1, 'ID Number is required'),
  fullName: z.string().min(1, 'Full name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['user', 'author', 'admin']),
});

export type User = z.infer<typeof UserSchema>;
