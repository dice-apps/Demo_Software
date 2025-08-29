'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Page from '@/components/layout/Page'
import { Users, UserPlus, X, Check } from 'lucide-react'
import {
  useFriends,
  useFriendSuggestions,
  useReceivedFriendRequests,
  useSendFriendRequest,
  useAcceptFriendRequest,
  useRejectFriendRequest,
  useRemoveFriend,
  useSentFriendRequests,
  useCancelFriendRequest,
} from '@/net/query/friends'
import api from '@/net/api'
import { useState } from 'react'
import { toast } from 'sonner'
import SectionHeader from '@/components/layout/SectionHeader'
import { useRouter } from 'next/navigation'

export default function FriendsPage() {
  const router = useRouter()
  const { data: friends, isLoading: isLoadingFriends, refetch: refetchFriends } = useFriends()
  const { data: suggestions, isLoading: isLoadingSuggestions, refetch: refetchSuggestions } = useFriendSuggestions()
  const {
    data: receivedRequests,
    isLoading: isLoadingRequests,
    refetch: refetchReceivedRequests,
  } = useReceivedFriendRequests()
  const { data: sentRequests, isLoading: isLoadingSentRequests, refetch: refetchSentRequests } = useSentFriendRequests()

  const refetchAll = () => {
    refetchFriends()
    refetchSuggestions()
    refetchReceivedRequests()
    refetchSentRequests()
  }

  const [processingUsers, setProcessingUsers] = useState<Set<string>>(new Set())

  const handleProfileClick = (userId: string) => {
    router.push(`/app/profile/${userId}`)
  }

  const sendFriendRequestMutation = useSendFriendRequest()
  const acceptRequestMutation = useAcceptFriendRequest()
  const rejectRequestMutation = useRejectFriendRequest()
  const removeFriendMutation = useRemoveFriend()
  const cancelRequestMutation = useCancelFriendRequest()

  const handleSendFriendRequest = async (userId: string) => {
    setProcessingUsers((prev) => new Set(prev).add(userId))
    sendFriendRequestMutation.mutate(
      { toUserId: userId },
      {
        onSuccess: () => {
          toast.success('Friend request sent! 🎉')
        },
        onError: () => {
          toast.error('Failed to send friend request')
        },
        onSettled: () => {
          setProcessingUsers((prev) => {
            const newSet = new Set(prev)
            newSet.delete(userId)
            return newSet
          })
          refetchAll()
        },
      },
    )
  }

  const handleAcceptRequest = async (requestId: string) => {
    setProcessingUsers((prev) => new Set(prev).add(requestId))
    acceptRequestMutation.mutate(requestId, {
      onSuccess: () => {
        toast.success('Friend request accepted! 🤝')
      },
      onError: () => {
        toast.error('Failed to accept friend request')
      },
      onSettled: () => {
        setProcessingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(requestId)
          return newSet
        })
        refetchAll()
      },
    })
  }

  const handleRejectRequest = async (requestId: string) => {
    setProcessingUsers((prev) => new Set(prev).add(requestId))
    rejectRequestMutation.mutate(requestId, {
      onSuccess: () => {
        toast.success('Friend request rejected')
      },
      onError: () => {
        toast.error('Failed to reject friend request')
      },
      onSettled: () => {
        setProcessingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(requestId)
          return newSet
        })
        refetchAll()
      },
    })
  }

  const handleRemoveFriend = async (friendId: string, friendName: string) => {
    if (!confirm(`Remove ${friendName} from your friends?`)) return

    setProcessingUsers((prev) => new Set(prev).add(friendId))
    removeFriendMutation.mutate(friendId, {
      onSuccess: () => {
        toast.success('Friend removed')
      },
      onError: () => {
        toast.error('Failed to remove friend')
      },
      onSettled: () => {
        setProcessingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(friendId)
          return newSet
        })
        refetchAll()
      },
    })
  }

  const handleCancelFriendRequest = async (requestId: string) => {
    setProcessingUsers((prev) => new Set(prev).add(requestId))
    cancelRequestMutation.mutate(requestId, {
      onSuccess: () => {
        toast.success('Friend request cancelled')
      },
      onError: () => {
        toast.error('Failed to cancel friend request')
      },
      onSettled: () => {
        setProcessingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(requestId)
          return newSet
        })
        refetchAll()
      },
    })
  }

  const peopleYouMayKnow = [
    ...(suggestions || []).map((suggestion) => ({
      ...suggestion,
      type: 'suggestion' as const,
      requestId: undefined,
    })),
    ...(sentRequests || []).map((request) => ({
      id: request.toUser.id,
      firstName: request.toUser.firstName,
      lastName: request.toUser.lastName,
      email: request.toUser.email,
      avatar: request.toUser.avatar,
      mutualFriendsCount: 0,
      type: 'sent-request' as const,
      requestId: request.id,
    })),
  ]

  if (isLoadingFriends || isLoadingSuggestions || isLoadingRequests || isLoadingSentRequests) {
    return <div>Loading...</div>
  }

  return (
    <Page>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Page Header */}
        <SectionHeader title="Friends" description="Connect with people you know" />

        {/* Friend Requests */}
        {receivedRequests && receivedRequests.length > 0 && (
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3">
                <UserPlus className="h-5 w-5" />
                Friend Requests
                <Badge variant="secondary">{receivedRequests.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {receivedRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
                        {request.fromUser.avatar ? (
                          <AvatarImage
                            src={api.files.getFileUrl(request.fromUser.avatar)}
                            alt={request.fromUser.firstName}
                          />
                        ) : (
                          <AvatarFallback>{request.fromUser.firstName.charAt(0)}</AvatarFallback>
                        )}
                      </Avatar>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {request.fromUser.firstName} {request.fromUser.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{request.fromUser.email}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleAcceptRequest(request.id)}
                        disabled={processingUsers.has(request.id)}
                        className="bg-green-600 hover:bg-green-700">
                        <Check className="h-4 w-4 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRejectRequest(request.id)}
                        disabled={processingUsers.has(request.id)}>
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* My Friends */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <Users className="h-5 w-5" />
              My Friends
              <Badge variant="secondary">{friends?.length || 0}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingFriends ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="text-gray-500 mt-4">Loading friends...</p>
              </div>
            ) : friends && friends.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="group relative border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => handleProfileClick(friend.id)}>
                    <div className="flex flex-col items-center text-center space-y-3">
                      <Avatar className="h-16 w-16">
                        {friend.avatar ? (
                          <AvatarImage src={api.files.getFileUrl(friend.avatar)} alt={friend.firstName} />
                        ) : (
                          <AvatarFallback className="text-lg">{friend.firstName.charAt(0)}</AvatarFallback>
                        )}
                      </Avatar>
                      <div className="min-h-[3rem] flex flex-col justify-center">
                        <p className="font-semibold text-gray-900 leading-tight">
                          {friend.firstName} {friend.lastName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 truncate max-w-full">{friend.email}</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveFriend(friend.id, `${friend.firstName} ${friend.lastName}`)
                        }}
                        disabled={processingUsers.has(friend.id)}
                        className="w-full"
                        variant="destructive">
                        Unfriend
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No friends yet</h3>
                <p className="text-gray-500">Check out the suggestions below to connect with people!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* People You May Know (Suggestions + Sent Requests) */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <UserPlus className="h-5 w-5" />
              People You May Know
              <Badge variant="secondary">{peopleYouMayKnow.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingSuggestions ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="text-gray-500 mt-4">Loading suggestions...</p>
              </div>
            ) : peopleYouMayKnow.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {peopleYouMayKnow.map((person) => (
                  <div
                    key={person.id}
                    className="group border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => handleProfileClick(person.id)}>
                    <div className="flex flex-col items-center text-center space-y-3">
                      <Avatar className="h-16 w-16">
                        {person.avatar ? (
                          <AvatarImage src={api.files.getFileUrl(person.avatar)} alt={person.firstName} />
                        ) : (
                          <AvatarFallback className="text-lg">{person.firstName.charAt(0)}</AvatarFallback>
                        )}
                      </Avatar>
                      <div className="min-h-[4rem] flex flex-col justify-center">
                        <p className="font-semibold text-gray-900 leading-tight">
                          {person.firstName} {person.lastName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 truncate max-w-full">{person.email}</p>
                        {person.type === 'suggestion' && person.mutualFriendsCount > 0 && (
                          <p className="text-xs text-gray-600 mt-1 font-medium">
                            {person.mutualFriendsCount} mutual friend
                            {person.mutualFriendsCount !== 1 ? 's' : ''}
                          </p>
                        )}
                        {person.type === 'sent-request' && (
                          <p className="text-xs text-blue-600 mt-1 font-medium">Friend request sent</p>
                        )}
                      </div>
                      {person.type === 'suggestion' ? (
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSendFriendRequest(person.id)
                          }}
                          disabled={processingUsers.has(person.id)}
                          className="w-full">
                          Add Friend
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCancelFriendRequest(person.requestId!)
                          }}
                          disabled={processingUsers.has(person.requestId!)}
                          className="w-full">
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <UserPlus className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No suggestions available</h3>
                <p className="text-gray-500">Check back later for new people to connect with!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
