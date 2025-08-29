import { z } from 'zod'

export type User = {
  id: string
  firstName: string
  lastName: string
  email: string
  avatar: string | null
  createdAt: string
  updatedAt: string
}

export type LoginDto = {
  token: string
  id: string
  firstName: string
  lastName: string
  email: string
  avatar: string | null
}

export type ProfileDto = {
  id: string
  username: string
  firstName: string
  lastName: string
  avatar: string | null
  email: string
  createdAt: string
  postCounts: {
    totalPosts: number
    eventPosts: number
    newsPosts: number
    pollPosts: number
  }
}

export const loginFormDtoSchema = z.object({
  username: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})
export type LoginFormDto = z.infer<typeof loginFormDtoSchema>

export const registerFormDtoSchema = z.object({
  username: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
})
export type RegisterFormDto = z.infer<typeof registerFormDtoSchema>

export const updateProfileDtoSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  avatar: z.string().optional(),
})
export type UpdateProfileDto = z.infer<typeof updateProfileDtoSchema>
