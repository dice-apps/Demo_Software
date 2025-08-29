import apiClient from '@/net/api/client'
import {
  type PostFormDto,
  type CommentFormDto,
  type LikeResponse,
  type VoteResponse,
  type PostDto,
  CommentDto,
} from '@/models'

const getPosts = async (): Promise<PostDto[]> => {
  const response = await apiClient.get<PostDto[]>(`/posts`)
  return response.data
}

const createPost = async (postData: PostFormDto): Promise<void> => {
  await apiClient.post<void>('/posts', postData)
}

const getPostsFeed = async () => {
  const response = await apiClient.get<PostDto[]>('/posts/feed')
  return response.data
}

const likePost = async (postId: string): Promise<LikeResponse> => {
  const response = await apiClient.post<LikeResponse>(`/posts/${postId}/like`)
  return response.data
}

const getComments = async (postId: string): Promise<CommentDto[]> => {
  const response = await apiClient.get<CommentDto[]>(`/posts/${postId}/comments`)
  return response.data
}

const addComment = async (postId: string, form: CommentFormDto): Promise<void> => {
  await apiClient.post<void>(`/posts/${postId}/comment`, form)
}

const sharePost = async (postId: string): Promise<{ message: string }> => {
  const response = await apiClient.post<{ message: string }>(`/posts/${postId}/share`)
  return response.data
}

const voteOnPoll = async (postId: string, optionId: string): Promise<VoteResponse> => {
  const response = await apiClient.post<VoteResponse>(`/posts/${postId}/vote/${optionId}`)
  return response.data
}

const getTrendingPosts = async (): Promise<PostDto[]> => {
  const response = await apiClient.get<PostDto[]>('/posts/trending')
  return response.data
}

const getPostsByUserId = async (userId: string): Promise<PostDto[]> => {
  const response = await apiClient.get<PostDto[]>(`/posts/users/${userId}`)
  return response.data
}

const deletePost = async (postId: string): Promise<void> => {
  await apiClient.delete<void>(`/posts/${postId}`)
}

export default {
  getPosts,
  createPost,
  getPostsFeed,
  likePost,
  getComments,
  addComment,
  sharePost,
  voteOnPoll,
  getTrendingPosts,
  getPostsByUserId,
  deletePost,
}
