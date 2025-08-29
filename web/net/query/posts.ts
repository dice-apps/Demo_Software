import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/net/api'
import { PostFormDto } from '@/models'

const QUERY_KEY_POSTS = 'posts'
const QUERY_KEY_MY_POSTS = 'my-posts'
const QUERY_KEY_MY_FEED = 'my-feed'
const QUERY_KEY_COMMENTS = 'comments'
const QUERY_KEY_TRENDING_POSTS = 'trending-posts'

export const useMyPosts = () => {
  return useQuery({
    queryKey: [QUERY_KEY_MY_POSTS],
    queryFn: () => api.posts.getPosts(),
  })
}

export const usePostFeed = () => {
  return useQuery({
    queryKey: [QUERY_KEY_MY_FEED],
    queryFn: () => api.posts.getPostsFeed(),
  })
}

export const useCreatePost = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (post: PostFormDto) => api.posts.createPost(post),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_POSTS] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_FEED] })
    },
  })
}

export const useLikePost = (postId?: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.posts.likePost(postId!),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_FEED] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_POSTS] })
    },
  })
}

export const useComments = (postId: string) => {
  return useQuery({
    queryKey: [QUERY_KEY_COMMENTS, postId],
    queryFn: () => api.posts.getComments(postId),
  })
}

export const useAddComment = (postId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (comment: string) =>
      api.posts.addComment(postId, {
        content: comment,
      }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_FEED] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_POSTS] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_COMMENTS, postId] })
    },
  })
}

export const useVoteOnPollOption = (postId?: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (optionId: string) => api.posts.voteOnPoll(postId!, optionId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_FEED] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_POSTS] })
    },
  })
}

export const useTrendingPosts = () => {
  return useQuery({
    queryKey: [QUERY_KEY_TRENDING_POSTS],
    queryFn: () => api.posts.getTrendingPosts(),
  })
}

export const usePostsByUserId = (userId: string) => {
  return useQuery({
    queryKey: [QUERY_KEY_POSTS, userId],
    queryFn: () => api.posts.getPostsByUserId(userId),
  })
}

export const useDeletePost = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (postId: string) => api.posts.deletePost(postId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_FEED] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_POSTS] })
    },
  })
}
