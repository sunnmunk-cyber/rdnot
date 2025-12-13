import { z } from 'zod'

// User schema with validation
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email('Invalid email format'),
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  weddingDate: z.string().datetime().optional(),
  partner: z.object({
    name: z.string().min(1, 'Partner name is required'),
    email: z.string().email('Invalid partner email'),
  }).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
})

// Auth schemas
export const SignInSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const SignUpSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export const ResetPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
})

export const UpdateProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
  weddingDate: z.string().datetime().optional(),
  partner: z.object({
    name: z.string().min(1, 'Partner name is required'),
    email: z.string().email('Invalid partner email'),
  }).optional(),
})

// Type exports
export type User = z.infer<typeof UserSchema>
export type SignInData = z.infer<typeof SignInSchema>
export type SignUpData = z.infer<typeof SignUpSchema>
export type ResetPasswordData = z.infer<typeof ResetPasswordSchema>
export type UpdateProfileData = z.infer<typeof UpdateProfileSchema>
