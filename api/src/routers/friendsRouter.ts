import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { getUserIdFromSession } from '../utils/jwtHelpers.js'
import { zBody } from '../utils/validators.js'
import {
  friendRequestFormDtoSchema,
  removeFriendFormDtoSchema,
  type FriendDto,
  type FriendRequestDto,
  type FriendSuggestionDto,
} from '../models/friend.js'
import type { HonoVariables } from '../type.js'
import {
  getFriendsByUserId,
  getFriendRequestsByUserId as getFriendRequestsReceivedToUserId,
  getFriendSuggestions,
  createFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  getFriendRequestById,
  removeFriend,
  getFriendRequestsSentFromUserId,
  cancelFriendRequest,
  getFriendById,
  getFriendRequestByUserId,
} from '../data/queries/friendsQueries.js'
import { getUserById } from '../data/queries/usersQueries.js'

const friendsRouter = new Hono<{ Variables: HonoVariables }>()

friendsRouter.get('/', async (c) => {
  const userId = getUserIdFromSession(c)

  const friends = await getFriendsByUserId(userId)
  return c.json<FriendDto[]>(friends)
})

friendsRouter.get('/suggestions', async (c) => {
  const userId = getUserIdFromSession(c)

  const suggestions = await getFriendSuggestions(userId)
  return c.json<FriendSuggestionDto[]>(suggestions)
})

friendsRouter.get('/requests', async (c) => {
  const userId = getUserIdFromSession(c)
  const requests = await getFriendRequestsReceivedToUserId(userId)
  return c.json<FriendRequestDto[]>(requests)
})

friendsRouter.get('/requests/sent', async (c) => {
  const userId = getUserIdFromSession(c)

  const requests = await getFriendRequestsSentFromUserId(userId)
  return c.json<FriendRequestDto[]>(requests)
})

friendsRouter.get('/:id', async (c) => {
  const userId = getUserIdFromSession(c)
  const friendId = c.req.param('id')

  const friend = await getFriendById(userId, friendId)
  return c.json<FriendDto | null>(friend)
})

friendsRouter.get('/requests/users/:userId', async (c) => {
  const currentUserId = getUserIdFromSession(c)
  const otherUserId = c.req.param('userId')

  if (currentUserId === otherUserId) {
    throw new HTTPException(400, {
      message: 'Cannot get friend request with yourself',
    })
  }

  const friendRequest = await getFriendRequestByUserId(currentUserId, otherUserId)
  return c.json<FriendRequestDto | null>(friendRequest)
})

friendsRouter.post('/requests', zBody(friendRequestFormDtoSchema), async (c) => {
  const userId = getUserIdFromSession(c)
  const { toUserId } = await c.req.valid('json')

  if (userId === toUserId) {
    throw new HTTPException(400, {
      message: 'Cannot send friend request to yourself',
    })
  }

  // Check if target user exists
  const targetUser = await getUserById(toUserId)
  if (!targetUser) {
    throw new HTTPException(404, {
      message: 'User not found',
    })
  }

  const friendRequest = await createFriendRequest(userId, toUserId)

  if (!friendRequest) {
    throw new HTTPException(409, {
      message: 'Friend request already exists or users are already friends',
    })
  }

  return c.json({
    message: 'Friend request sent successfully',
  })
})

friendsRouter.post('/requests/:id/accept', async (c) => {
  const userId = getUserIdFromSession(c)
  const requestId = c.req.param('id')

  // Validate request exists and user is authorized
  const request = await getFriendRequestById(requestId)
  if (!request) {
    throw new HTTPException(404, {
      message: 'Friend request not found',
    })
  }

  if (request.toUserId !== userId) {
    throw new HTTPException(403, {
      message: 'Not authorized to accept this friend request',
    })
  }

  const success = await acceptFriendRequest(requestId, userId)

  if (!success) {
    throw new HTTPException(400, {
      message: 'Failed to accept friend request',
    })
  }

  return c.json({
    message: 'Friend request accepted successfully',
  })
})

friendsRouter.post('/requests/:id/reject', async (c) => {
  const userId = getUserIdFromSession(c)
  const requestId = c.req.param('id')

  // Validate request exists and user is authorized
  const request = await getFriendRequestById(requestId)
  if (!request) {
    throw new HTTPException(404, {
      message: 'Friend request not found',
    })
  }

  if (request.toUserId !== userId) {
    throw new HTTPException(403, {
      message: 'Not authorized to reject this friend request',
    })
  }

  const success = await rejectFriendRequest(requestId, userId)

  if (!success) {
    throw new HTTPException(400, {
      message: 'Failed to reject friend request',
    })
  }

  return c.json({
    message: 'Friend request rejected successfully',
  })
})

friendsRouter.post('/requests/:id/cancel', async (c) => {
  const userId = getUserIdFromSession(c)
  const requestId = c.req.param('id')

  const request = await getFriendRequestById(requestId)
  if (!request) {
    throw new HTTPException(404, {
      message: 'Friend request not found',
    })
  }

  if (request.fromUserId !== userId) {
    throw new HTTPException(403, {
      message: 'Not authorized to cancel this friend request',
    })
  }

  const success = await cancelFriendRequest(requestId, userId)

  if (!success) {
    throw new HTTPException(400, {
      message: 'Failed to cancel friend request',
    })
  }

  return c.json({
    message: 'Friend request canceled successfully',
  })
})

friendsRouter.delete('/:id', async (c) => {
  const userId = getUserIdFromSession(c)
  const friendId = c.req.param('id')

  if (userId === friendId) {
    throw new HTTPException(400, {
      message: 'Cannot remove yourself as a friend',
    })
  }

  const success = await removeFriend(userId, friendId)

  if (!success) {
    throw new HTTPException(404, {
      message: 'Friendship not found',
    })
  }

  return c.json({
    message: 'Friend removed successfully',
  })
})

export default friendsRouter
