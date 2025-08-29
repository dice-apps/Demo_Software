import apiClient from '@/net/api/client'
import { type FriendDto, type FriendSuggestionDto, type FriendRequestDto, type FriendRequestFormDto } from '@/models'

const getFriends = async () => {
  const response = await apiClient.get<FriendDto[]>('/friends')
  return response.data
}

const getFriendSuggestions = async () => {
  const response = await apiClient.get<FriendSuggestionDto[]>('/friends/suggestions')
  return response.data
}

const getReceivedFriendRequests = async (): Promise<FriendRequestDto[]> => {
  const response = await apiClient.get<FriendRequestDto[]>('/friends/requests')
  return response.data
}

const getSentFriendRequests = async (): Promise<FriendRequestDto[]> => {
  const response = await apiClient.get<FriendRequestDto[]>('/friends/requests/sent')
  return response.data
}

const sendFriendRequest = async (data: FriendRequestFormDto): Promise<void> => {
  await apiClient.post<void>('/friends/requests', data)
}

const acceptFriendRequest = async (requestId: string): Promise<void> => {
  await apiClient.post<void>(`/friends/requests/${requestId}/accept`)
}

const rejectFriendRequest = async (requestId: string): Promise<void> => {
  await apiClient.post<void>(`/friends/requests/${requestId}/reject`)
}

const cancelFriendRequest = async (requestId: string): Promise<void> => {
  await apiClient.post<void>(`/friends/requests/${requestId}/cancel`)
}

const removeFriend = async (friendId: string): Promise<void> => {
  await apiClient.delete<void>(`/friends/${friendId}`)
}

const getFriendById = async (friendId: string) => {
  const response = await apiClient.get<FriendDto | null>(`/friends/${friendId}`)
  return response.data
}

const getFriendRequestByUserId = async (userId: string) => {
  const response = await apiClient.get<FriendRequestDto | null>(`/friends/requests/users/${userId}`)
  return response.data
}

export default {
  getFriends,
  getFriendSuggestions,
  getReceivedFriendRequests,
  getSentFriendRequests,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  cancelFriendRequest,
  removeFriend,
  getFriendById,
  getFriendRequestByUserId,
}
