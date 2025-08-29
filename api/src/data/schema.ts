import { z } from 'zod'

export const UserSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().max(100),
  lastName: z.string().max(100),
  email: z.string().max(255),
  passwordHash: z.string(),
  avatar: z.string().nullable(),
  createdAt: z.preprocess((arg) => new Date(arg as string), z.date()),
  updatedAt: z.preprocess((arg) => new Date(arg as string), z.date()),
})

export const UserWithoutPasswordSchema = UserSchema.omit({ passwordHash: true })

export type User = z.infer<typeof UserSchema>

export type UserWithoutPassword = z.infer<typeof UserWithoutPasswordSchema>

export const PostSchema = z.object({
  id: z.string().uuid(),
  type: z.string().max(10),
  description: z.string(),
  authorId: z.string().uuid(),
  postedDatetime: z.preprocess((arg) => new Date(arg as string), z.date()),
  likes: z.number().int().default(0),
  shares: z.number().int().default(0),
})

export type Post = z.infer<typeof PostSchema>

export const EventSchema = z.object({
  postId: z.string().uuid(),
  photoUploaded: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
})

export type Event = z.infer<typeof EventSchema>

export const EventContributorSchema = z.object({
  eventId: z.string().uuid(),
  userId: z.string().uuid(),
})

export type EventContributor = z.infer<typeof EventContributorSchema>

export const NewsSchema = z.object({
  postId: z.string().uuid(),
  photoUploaded: z.string().nullable().optional(),
  videoUploaded: z.string().nullable().optional(),
})

export type News = z.infer<typeof NewsSchema>

export const PollSchema = z.object({
  postId: z.string().uuid(),
  type: z.string().max(10).nullable().optional(),
})

export type Poll = z.infer<typeof PollSchema>

export const PollOptionSchema = z.object({
  id: z.string().uuid(),
  pollId: z.string().uuid(),
  optionText: z.string(),
})

export type PollOption = z.infer<typeof PollOptionSchema>

export const FriendSchema = z.object({
  userId: z.string().uuid(),
  friendId: z.string().uuid(),
})

export type Friend = z.infer<typeof FriendSchema>

export const CommentSchema = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid(),
  authorId: z.string().uuid(),
  content: z.string(),
  createdAt: z.preprocess((arg) => new Date(arg as string), z.date()),
})

export type Comment = z.infer<typeof CommentSchema>

export const LikeSchema = z.object({
  postId: z.string().uuid(),
  userId: z.string().uuid(),
})

export type Like = z.infer<typeof LikeSchema>

export const PollOptionVoteSchema = z.object({
  optionId: z.string().uuid(),
  userId: z.string().uuid(),
})

export type PollOptionVote = z.infer<typeof PollOptionVoteSchema>

export const FriendRequestSchema = z.object({
  id: z.string().uuid(),
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
})

export type FriendRequest = z.infer<typeof FriendRequestSchema>
