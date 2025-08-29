'use client'

import { Button } from '@/components/ui/button'
import { UserMinus, UserPlus, UserX, UserCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  useFriends,
  useSentFriendRequests,
  useReceivedFriendRequests,
  useRemoveFriend,
  useSendFriendRequest,
  useCancelFriendRequest,
  useAcceptFriendRequest,
  useRejectFriendRequest,
} from '@/net/query/friends'
import { useMemo } from 'react'

interface RelationshipButtonProps {
  userId: string
  userFirstName?: string
  onRelationshipChange?: () => void
}

const RelationshipButton: React.FC<RelationshipButtonProps> = ({ userId, userFirstName, onRelationshipChange }) => {
  const { data: friends, isLoading: isLoadingFriends, refetch: refetchFriends } = useFriends()
  const { data: sentRequests, isLoading: isLoadingSentRequests, refetch: refetchSentRequests } = useSentFriendRequests()
  const {
    data: receivedRequests,
    isLoading: isLoadingReceivedRequests,
    refetch: refetchReceivedRequests,
  } = useReceivedFriendRequests()

  const { mutate: sendFriendRequest, isPending: isSendingFriendRequest } = useSendFriendRequest()
  const { mutate: cancelFriendRequest, isPending: isCancellingFriendRequest } = useCancelFriendRequest()
  const { mutate: acceptFriendRequest, isPending: isAcceptingFriendRequest } = useAcceptFriendRequest()
  const { mutate: rejectFriendRequest, isPending: isRejectingFriendRequest } = useRejectFriendRequest()
  const { mutate: removeFriend, isPending: isRemovingFriend } = useRemoveFriend()

  const relationshipData = useMemo(() => {
    if (!userId || isLoadingFriends || isLoadingSentRequests || isLoadingReceivedRequests) {
      return null
    }

    const isFriend = friends?.some((friend) => friend.id === userId)
    if (isFriend) {
      return { status: 'friends' as const, requestId: undefined }
    }

    const sentRequest = sentRequests?.find((req) => req.toUser.id === userId)
    if (sentRequest) {
      return { status: 'request-sent' as const, requestId: sentRequest.id }
    }

    const receivedRequest = receivedRequests?.find((req) => req.fromUser.id === userId)
    if (receivedRequest) {
      return { status: 'request-received' as const, requestId: receivedRequest.id }
    }

    return { status: 'none' as const, requestId: undefined }
  }, [
    userId,
    friends,
    sentRequests,
    receivedRequests,
    isLoadingFriends,
    isLoadingSentRequests,
    isLoadingReceivedRequests,
  ])

  const refetchAll = () => {
    refetchFriends()
    refetchSentRequests()
    refetchReceivedRequests()
    onRelationshipChange?.()
  }

  const handleSendFriendRequest = () => {
    if (!userId) return
    sendFriendRequest(
      { toUserId: userId },
      {
        onSuccess: () => {
          toast.success(`Friend request sent${userFirstName ? ` to ${userFirstName}` : ''}!`)
          refetchAll()
        },
        onError: () => {
          toast.error('Failed to send friend request')
        },
      },
    )
  }

  const handleCancelFriendRequest = () => {
    if (!relationshipData?.requestId) return
    cancelFriendRequest(relationshipData.requestId, {
      onSuccess: () => {
        toast.success('Friend request cancelled')
        refetchAll()
      },
      onError: () => {
        toast.error('Failed to cancel friend request')
      },
    })
  }

  const handleAcceptFriendRequest = () => {
    if (!relationshipData?.requestId) return
    acceptFriendRequest(relationshipData.requestId, {
      onSuccess: () => {
        toast.success(`You are now friends${userFirstName ? ` with ${userFirstName}` : ''}!`)
        refetchAll()
      },
      onError: () => {
        toast.error('Failed to accept friend request')
      },
    })
  }

  const handleRejectFriendRequest = () => {
    if (!relationshipData?.requestId) return
    rejectFriendRequest(relationshipData.requestId, {
      onSuccess: () => {
        toast.success('Friend request declined')
        refetchAll()
      },
      onError: () => {
        toast.error('Failed to decline friend request')
      },
    })
  }

  const handleRemoveFriend = () => {
    if (!userId) return
    removeFriend(userId, {
      onSuccess: () => {
        toast.success(`Removed${userFirstName ? ` ${userFirstName}` : ''} from friends`)
        refetchAll()
      },
      onError: () => {
        toast.error('Failed to remove friend')
      },
    })
  }

  const isLoading = isLoadingFriends || isLoadingSentRequests || isLoadingReceivedRequests
  if (isLoading || !relationshipData) {
    return (
      <Button disabled variant="outline" size="sm" className="flex items-center gap-2 text-sm">
        <UserPlus className="h-4 w-4" />
        <span>Loading...</span>
      </Button>
    )
  }

  const { status } = relationshipData

  const isAnyActionPending =
    isSendingFriendRequest ||
    isCancellingFriendRequest ||
    isAcceptingFriendRequest ||
    isRejectingFriendRequest ||
    isRemovingFriend

  switch (status) {
    case 'none':
      return (
        <Button
          onClick={handleSendFriendRequest}
          disabled={isSendingFriendRequest}
          variant="outline"
          size="sm"
          className={`flex items-center gap-2 text-sm ${isAnyActionPending ? 'opacity-75' : ''}`}>
          <UserPlus className="h-4 w-4" />
          <span>{isSendingFriendRequest ? 'Sending...' : 'Add Friend'}</span>
        </Button>
      )

    case 'friends':
      return (
        <Button
          onClick={handleRemoveFriend}
          disabled={isRemovingFriend}
          variant="outline"
          size="sm"
          className={`flex items-center gap-2 text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 ${isAnyActionPending ? 'opacity-75' : ''}`}>
          <UserMinus className="h-4 w-4" />
          <span>{isRemovingFriend ? 'Removing...' : 'Remove Friend'}</span>
        </Button>
      )

    case 'request-sent':
      return (
        <Button
          onClick={handleCancelFriendRequest}
          disabled={isCancellingFriendRequest}
          variant="outline"
          size="sm"
          className={`flex items-center gap-2 text-sm hover:bg-gray-50 ${isAnyActionPending ? 'opacity-75' : ''}`}>
          <UserX className="h-4 w-4" />
          <span>{isCancellingFriendRequest ? 'Cancelling...' : 'Cancel Request'}</span>
        </Button>
      )

    case 'request-received':
      return (
        <div className={`flex gap-2 ${isAnyActionPending ? 'opacity-75' : ''}`}>
          <Button
            onClick={handleAcceptFriendRequest}
            disabled={isAcceptingFriendRequest}
            size="sm"
            className="flex items-center gap-2 text-sm bg-green-600 hover:bg-green-700">
            <UserCheck className="h-4 w-4" />
            <span>{isAcceptingFriendRequest ? 'Accepting...' : 'Accept'}</span>
          </Button>
          <Button
            onClick={handleRejectFriendRequest}
            disabled={isRejectingFriendRequest}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200">
            <X className="h-4 w-4" />
            <span>{isRejectingFriendRequest ? 'Declining...' : 'Decline'}</span>
          </Button>
        </div>
      )

    default:
      return null
  }
}

export default RelationshipButton
