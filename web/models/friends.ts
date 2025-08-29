import { z } from 'zod'

export type FriendDto = {
  id: string
  firstName: string
  lastName: string
  email: string
  avatar: string | null
}

export type FriendRequestDto = {
  id: string
  fromUser: FriendDto
  toUser: FriendDto
}

export type FriendSuggestionDto = {
  id: string
  firstName: string
  lastName: string
  email: string
  avatar: string | null
  mutualFriendsCount: number
}

export const friendRequestFormDtoSchema = z.object({
  toUserId: z.string().uuid('Invalid user ID format'),
})
export type FriendRequestFormDto = z.infer<typeof friendRequestFormDtoSchema>
