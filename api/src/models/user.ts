import { z } from 'zod'

export const loginFormDtoSchema = z.object({
  username: z.string(),
  password: z.string(),
})

export const loginDtoSchema = z.object({
  token: z.string(),
  id: z.string(),
})

export const registerFormDtoSchema = z.object({
  username: z.string(),
  password: z.string(),
  firstName: z.string(),
  lastName: z.string(),
})

export const updateProfileDtoSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  avatar: z.string().optional(),
})

export type UpdateProfileDto = z.infer<typeof updateProfileDtoSchema>

export type ProfileDto = {
  id: string
  username: string
  firstName: string
  lastName: string
  avatar: string | null
  email: string
  createdAt: Date
  postCounts: {
    totalPosts: number
    eventPosts: number
    newsPosts: number
    pollPosts: number
  }
}

export type LoginFormDto = z.infer<typeof loginFormDtoSchema>
export type LoginDto = z.infer<typeof loginDtoSchema>
export type RegisterFormDto = z.infer<typeof registerFormDtoSchema>
