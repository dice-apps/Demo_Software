import { z } from 'zod'

export const PostFeedItemSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  description: z.string(),
  authorId: z.string().uuid(),
  createdAt: z.preprocess((arg) => new Date(arg as string), z.date()),
  updatedAt: z.preprocess((arg) => new Date(arg as string), z.date()),
  likeCount: z.number().int(),
  shareCount: z.number().int(),
  isLiked: z.boolean(),
  commentsCount: z.bigint(),
  authorFirstName: z.string(),
  authorLastName: z.string(),
  authorAvatar: z.string().nullable(),
  eventPhoto: z.string().nullable(),
  eventLocation: z.string().nullable(),
  newsPhoto: z.string().nullable(),
  newsVideo: z.string().nullable(),
})

export const CommentSelectSchema = z.object({
  id: z.string().uuid(),
  content: z.string(),
  authorId: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  avatar: z.string().nullable(),
  createdAt: z.preprocess((arg) => new Date(arg as string), z.date()),
})

export const PollOptionSelectSchema = z.object({
  optionId: z.string().uuid(),
  optionText: z.string(),
  votes: z.bigint(),
})
