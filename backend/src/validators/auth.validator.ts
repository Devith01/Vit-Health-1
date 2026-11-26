import { z } from 'zod';

const registrationNo = z
  .string()
  .trim()
  .min(4, 'Registration number is required')
  .max(30, 'Registration number is too long')
  .regex(/^[A-Za-z0-9-]+$/, 'Use only letters, numbers, and hyphens');

export const loginSchema = z.object({
  registrationNo,
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

export const registerStudentSchema = z.object({
  registrationNo,
  fullName: z.string().trim().min(2, 'Student name is required').max(120),
  blockName: z.string().trim().min(1, 'Block is required').max(50),
  roomNum: z.string().trim().min(1, 'Room number is required').max(20),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterStudentInput = z.infer<typeof registerStudentSchema>;
