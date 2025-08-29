import { z } from 'zod'

export type PollOptionDto = {
  optionId: string
  optionText: string
  votes: number
}

export type CommentDto = {
  id: string
  content: string
  authorId: string
  firstName: string
  lastName: string
  avatar: string | null
  createdAt: string
}

export type PostDto = {
  id: string
  likeCount: number
  commentsCount: number
  shareCount: number
  isLiked: boolean
  createdAt: string
  updatedAt: string
  author: {
    id: string
    firstName: string
    lastName: string
    avatar: string | null
  }
} & (
  | {
      type: 'event'
      description: string
      location: string | null
      uploadedPhoto: string | null
    }
  | {
      type: 'news'
      description: string
      uploadedPhoto: string | null
      uploadedVideo: string | null
    }
  | {
      type: 'poll'
      description: string
      pollOptions: readonly PollOptionDto[]
    }
)

export type Post = {
  id: string
  type: string
  description: string
  authorId: string
  postedDatetime: string
  likes: number
  shares: number
}

export type LikeResponse = {
  message: string
  liked: boolean
}

export type VoteResponse = {
  message: string
  voted: boolean
}

export const postFormDtoSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('event'),
    description: z.string().min(1),
    location: z.string().min(1),
    uploadedPhoto: z.string().optional(),
  }),
  z.object({
    type: z.literal('news'),
    description: z.string().min(1),
    uploadedPhoto: z.string().optional(),
    uploadedVideo: z.string().optional(),
  }),
  z.object({
    type: z.literal('poll'),
    description: z.string().min(1),
    pollOptions: z
      .array(
        z.object({
          optionText: z.string().min(1),
        }),
      )
      .min(2, 'Poll must have at least 2 options')
      .max(10, 'Poll cannot have more than 10 options'),
  }),
])

export type PostFormDto = z.infer<typeof postFormDtoSchema>

export const commentFormDtoSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty'),
})

export type CommentFormDto = z.infer<typeof commentFormDtoSchema>
