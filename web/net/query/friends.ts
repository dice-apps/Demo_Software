import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { FriendRequestFormDto } from '@/models'

const QUERY_KEY_FRIENDS = 'friends'
const QUERY_KEY_FRIEND_SUGGESTIONS = 'friend-suggestions'
const QUERY_KEY_RECEIVED_FRIEND_REQUESTS = 'received-friend-requests'
const QUERY_KEY_SENT_FRIEND_REQUESTS = 'sent-friend-requests'
const QUERY_KEY_FRIEND_BY_ID = 'friend-by-id'
const QUERY_KEY_HAS_FRIEND_REQUEST = 'has-friend-request'

export const useFriends = () => {
  return useQuery({
    queryKey: [QUERY_KEY_FRIENDS],
    queryFn: () => api.friends.getFriends(),
  })
}

export const useFriendSuggestions = () => {
  return useQuery({
    queryKey: [QUERY_KEY_FRIEND_SUGGESTIONS],
    queryFn: () => api.friends.getFriendSuggestions(),
  })
}

export const useReceivedFriendRequests = () => {
  return useQuery({
    queryKey: [QUERY_KEY_RECEIVED_FRIEND_REQUESTS],
    queryFn: () => api.friends.getReceivedFriendRequests(),
  })
}

export const useSentFriendRequests = () => {
  return useQuery({
    queryKey: [QUERY_KEY_SENT_FRIEND_REQUESTS],
    queryFn: () => api.friends.getSentFriendRequests(),
  })
}

export const useSendFriendRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: FriendRequestFormDto) => api.friends.sendFriendRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_SENT_FRIEND_REQUESTS] })
    },
  })
}

export const useAcceptFriendRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (requestId: string) => api.friends.acceptFriendRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_FRIENDS] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_RECEIVED_FRIEND_REQUESTS] })
    },
  })
}

export const useRejectFriendRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (requestId: string) => api.friends.rejectFriendRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_RECEIVED_FRIEND_REQUESTS] })
    },
  })
}

export const useCancelFriendRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (requestId: string) => api.friends.cancelFriendRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_SENT_FRIEND_REQUESTS] })
    },
  })
}

export const useRemoveFriend = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (friendId: string) => api.friends.removeFriend(friendId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_FRIENDS] })
    },
  })
}

export const useIsFriend = (friendId: string) => {
  return useQuery({
    queryKey: [QUERY_KEY_FRIEND_BY_ID, friendId],
    queryFn: () => {
      const friend = api.friends.getFriendById(friendId)
      return friend !== null
    },
  })
}

export const useHasFriendRequest = (userId: string) => {
  return useQuery({
    queryKey: [QUERY_KEY_HAS_FRIEND_REQUEST, userId],
    queryFn: () => {
      const friendRequest = api.friends.getFriendRequestByUserId(userId)
      return friendRequest !== null
    },
  })
}
