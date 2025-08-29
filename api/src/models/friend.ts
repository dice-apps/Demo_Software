import { z } from 'zod'

export const friendRequestFormDtoSchema = z.object({
  toUserId: z.string().uuid(),
})

export const removeFriendFormDtoSchema = z.object({
  friendId: z.string().uuid(),
})

export const friendDtoSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  avatar: z.string().nullable(),
})

export const friendRequestDtoSchema = z.object({
  id: z.string().uuid(),
  fromUser: friendDtoSchema,
  toUser: friendDtoSchema,
})

export const friendSuggestionDtoSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  avatar: z.string().nullable(),
  mutualFriendsCount: z.number().int().default(0),
})

export type FriendRequestFormDto = z.infer<typeof friendRequestFormDtoSchema>
export type RemoveFriendFormDto = z.infer<typeof removeFriendFormDtoSchema>
export type FriendDto = z.infer<typeof friendDtoSchema>
export type FriendRequestDto = z.infer<typeof friendRequestDtoSchema>
export type FriendSuggestionDto = z.infer<typeof friendSuggestionDtoSchema>
