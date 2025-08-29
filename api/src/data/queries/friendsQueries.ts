import { sql } from 'slonik'
import pool from '../client.js'
import { type FriendRequest, FriendRequestSchema, UserSchema, type User, UserWithoutPasswordSchema } from '../schema.js'
import type { FriendDto, FriendRequestDto, FriendSuggestionDto } from '../../models/friend.js'
import logger from '../../utils/logger.js'
import { z } from 'zod'

export async function getFriendsByUserId(userId: string): Promise<FriendDto[]> {
  logger.info({ userId }, 'Getting friends for user')

  const friends = await pool.any(sql.type(UserWithoutPasswordSchema)`
    SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.avatar, u.created_at, u.updated_at
    FROM users u
    INNER JOIN friends f ON (f.user_id = u.id AND f.friend_id = ${userId})
                         OR (f.friend_id = u.id AND f.user_id = ${userId})
    WHERE u.id != ${userId}
    ORDER BY u.first_name, u.last_name
  `)

  return friends.map((friend) => ({
    id: friend.id,
    firstName: friend.firstName,
    lastName: friend.lastName,
    email: friend.email,
    avatar: friend.avatar,
  }))
}

export async function getFriendRequestsByUserId(userId: string): Promise<FriendRequestDto[]> {
  logger.info({ userId }, 'Getting friend requests for user')

  const requests = await pool.any(sql.unsafe`
    SELECT 
      fr.id,
      from_user.id as from_id,
      from_user.first_name as from_first_name,
      from_user.last_name as from_last_name,
      from_user.email as from_email,
      from_user.avatar as from_avatar,
      to_user.id as to_id,
      to_user.first_name as to_first_name,
      to_user.last_name as to_last_name,
      to_user.email as to_email,
      to_user.avatar as to_avatar
    FROM friend_request fr
    INNER JOIN users from_user ON fr.from_user_id = from_user.id
    INNER JOIN users to_user ON fr.to_user_id = to_user.id
    WHERE fr.to_user_id = ${userId}
    ORDER BY from_user.first_name, from_user.last_name
  `)

  return requests.map((request) => ({
    id: request.id,
    fromUser: {
      id: request.fromId,
      firstName: request.fromFirstName,
      lastName: request.fromLastName,
      email: request.fromEmail,
      avatar: request.fromAvatar,
    },
    toUser: {
      id: request.toId,
      firstName: request.toFirstName,
      lastName: request.toLastName,
      email: request.toEmail,
      avatar: request.toAvatar,
    },
  }))
}

export async function getFriendRequestsSentFromUserId(userId: string): Promise<FriendRequestDto[]> {
  logger.info({ userId }, 'Getting friend requests for user')

  const requests = await pool.any(sql.unsafe`
    SELECT 
      fr.id,
      from_user.id as from_id,
      from_user.first_name as from_first_name,
      from_user.last_name as from_last_name,
      from_user.email as from_email,
      from_user.avatar as from_avatar,
      to_user.id as to_id,
      to_user.first_name as to_first_name,
      to_user.last_name as to_last_name,
      to_user.email as to_email,
      to_user.avatar as to_avatar
    FROM friend_request fr
    INNER JOIN users from_user ON fr.from_user_id = from_user.id
    INNER JOIN users to_user ON fr.to_user_id = to_user.id
    WHERE fr.from_user_id = ${userId}
    ORDER BY from_user.first_name, from_user.last_name
  `)

  return requests.map((request) => ({
    id: request.id,
    fromUser: {
      id: request.fromId,
      firstName: request.fromFirstName,
      lastName: request.fromLastName,
      email: request.fromEmail,
      avatar: request.fromAvatar,
    },
    toUser: {
      id: request.toId,
      firstName: request.toFirstName,
      lastName: request.toLastName,
      email: request.toEmail,
      avatar: request.toAvatar,
    },
  }))
}

export async function getFriendSuggestions(userId: string): Promise<FriendSuggestionDto[]> {
  logger.info({ userId }, 'Getting friend suggestions for user')

  const suggestions = await pool.any(sql.unsafe`
    SELECT DISTINCT 
      u.id, 
      u.first_name, 
      u.last_name, 
      u.email, 
      u.avatar,
      COALESCE(mutual_friends.count, 0) as mutual_friends_count
    FROM users u
    LEFT JOIN (
      SELECT 
        potential_friend.id,
        COUNT(*) as count
      FROM users potential_friend
      INNER JOIN friends mf1 ON (mf1.user_id = potential_friend.id OR mf1.friend_id = potential_friend.id)
      INNER JOIN friends mf2 ON (mf2.user_id = ${userId} OR mf2.friend_id = ${userId})
      WHERE 
        potential_friend.id != ${userId}
        AND ((mf1.user_id = mf2.user_id AND mf1.friend_id != ${userId} AND mf2.friend_id != potential_friend.id)
             OR (mf1.user_id = mf2.friend_id AND mf1.friend_id != ${userId} AND mf2.user_id != potential_friend.id)
             OR (mf1.friend_id = mf2.user_id AND mf1.user_id != ${userId} AND mf2.friend_id != potential_friend.id)
             OR (mf1.friend_id = mf2.friend_id AND mf1.user_id != ${userId} AND mf2.user_id != potential_friend.id))
      GROUP BY potential_friend.id
    ) mutual_friends ON mutual_friends.id = u.id
    WHERE u.id != ${userId}
    AND NOT EXISTS (
      SELECT 1 FROM friends f 
      WHERE (f.user_id = ${userId} AND f.friend_id = u.id) 
         OR (f.user_id = u.id AND f.friend_id = ${userId})
    )
    AND NOT EXISTS (
      SELECT 1 FROM friend_request fr 
      WHERE (fr.from_user_id = ${userId} AND fr.to_user_id = u.id) 
         OR (fr.from_user_id = u.id AND fr.to_user_id = ${userId})
    )
    ORDER BY mutual_friends_count DESC, u.first_name, u.last_name
    LIMIT 10
  `)

  return suggestions.map((suggestion) => ({
    id: suggestion.id,
    firstName: suggestion.firstName,
    lastName: suggestion.lastName,
    email: suggestion.email,
    avatar: suggestion.avatar,
    mutualFriendsCount: parseInt(suggestion.mutualFriendsCount.toString()) || 0,
  }))
}

export async function createFriendRequest(fromUserId: string, toUserId: string): Promise<FriendRequest | null> {
  logger.info({ fromUserId, toUserId }, 'Creating friend request')

  // Check if users are already friends
  const existingFriendship = await pool.maybeOne(sql.unsafe`
    SELECT 1 FROM friends 
    WHERE (user_id = ${fromUserId} AND friend_id = ${toUserId}) 
       OR (user_id = ${toUserId} AND friend_id = ${fromUserId})
  `)

  if (existingFriendship) {
    logger.info('Users are already friends')
    return null
  }

  // Check if request already exists
  const existingRequest = await pool.maybeOne(sql.type(FriendRequestSchema)`
    SELECT * FROM friend_request 
    WHERE (from_user_id = ${fromUserId} AND to_user_id = ${toUserId}) 
       OR (from_user_id = ${toUserId} AND to_user_id = ${fromUserId})
  `)

  if (existingRequest) {
    logger.info('Friend request already exists')
    return null
  }

  const newRequest = await pool.one(sql.type(FriendRequestSchema)`
    INSERT INTO friend_request (id, from_user_id, to_user_id) 
    VALUES (gen_random_uuid(), ${fromUserId}, ${toUserId})
    RETURNING id, from_user_id, to_user_id
  `)

  return newRequest
}

export async function acceptFriendRequest(requestId: string, userId: string): Promise<boolean> {
  logger.info({ requestId, userId }, 'Accepting friend request')

  const request = await pool.maybeOne(sql.type(FriendRequestSchema)`
    SELECT * FROM friend_request 
    WHERE id = ${requestId} AND to_user_id = ${userId}
  `)

  if (!request) {
    logger.info('Friend request not found or user not authorized')
    return false
  }

  // Start transaction
  await pool.transaction(async (connection) => {
    // Create friendship (both directions)
    await connection.query(sql.unsafe`
      INSERT INTO friends (user_id, friend_id)
      VALUES (${request.fromUserId}, ${request.toUserId})
    `)

    await connection.query(sql.unsafe`
      INSERT INTO friends (user_id, friend_id)
      VALUES (${request.toUserId}, ${request.fromUserId})
    `)

    // Delete the friend request
    await connection.query(sql.unsafe`
      DELETE FROM friend_request WHERE id = ${requestId}
    `)
  })

  logger.info('Friend request accepted successfully')
  return true
}

export async function rejectFriendRequest(requestId: string, userId: string): Promise<boolean> {
  logger.info({ requestId, userId }, 'Rejecting friend request')

  const result = await pool.query(sql.unsafe`
    DELETE FROM friend_request 
    WHERE id = ${requestId} AND to_user_id = ${userId}
  `)

  const success = result.rowCount > 0
  logger.info({ success }, 'Friend request rejection result')
  return success
}

export async function cancelFriendRequest(requestId: string, userId: string): Promise<boolean> {
  logger.info({ requestId, userId }, 'Canceling friend request')

  const result = await pool.query(sql.unsafe`
    DELETE FROM friend_request 
    WHERE id = ${requestId} AND from_user_id = ${userId}
  `)

  const success = result.rowCount > 0
  logger.info({ success }, 'Friend request cancellation result')
  return success
}

export async function getFriendRequestById(requestId: string): Promise<FriendRequest | null> {
  const request = await pool.maybeOne(sql.type(FriendRequestSchema)`
    SELECT * FROM friend_request WHERE id = ${requestId}
  `)
  return request ?? null
}

export async function getFriendRequestByUserId(
  currentUserId: string,
  otherUserId: string,
): Promise<FriendRequestDto | null> {
  logger.info({ currentUserId, otherUserId }, 'Getting friend request between users')

  const request = await pool.maybeOne(sql.unsafe`
    SELECT 
      fr.id,
      from_user.id as from_id,
      from_user.first_name as from_first_name,
      from_user.last_name as from_last_name,
      from_user.email as from_email,
      from_user.avatar as from_avatar,
      to_user.id as to_id,
      to_user.first_name as to_first_name,
      to_user.last_name as to_last_name,
      to_user.email as to_email,
      to_user.avatar as to_avatar
    FROM friend_request fr
    INNER JOIN users from_user ON fr.from_user_id = from_user.id
    INNER JOIN users to_user ON fr.to_user_id = to_user.id
    WHERE (fr.from_user_id = ${currentUserId} AND fr.to_user_id = ${otherUserId})
       OR (fr.from_user_id = ${otherUserId} AND fr.to_user_id = ${currentUserId})
  `)

  if (!request) {
    return null
  }

  return {
    id: request.id,
    fromUser: {
      id: request.fromId,
      firstName: request.fromFirstName,
      lastName: request.fromLastName,
      email: request.fromEmail,
      avatar: request.fromAvatar,
    },
    toUser: {
      id: request.toId,
      firstName: request.toFirstName,
      lastName: request.toLastName,
      email: request.toEmail,
      avatar: request.toAvatar,
    },
  }
}

const FriendSchema = z.object({
  userId: z.string(),
  friendId: z.string(),
})

export async function removeFriend(userId: string, friendId: string): Promise<boolean> {
  logger.info({ userId, friendId }, 'Removing friend')

  // Check if users are actually friends
  const existingFriendship = await pool.maybeOne(sql.type(FriendSchema)`
    SELECT user_id as "userId", friend_id as "friendId" FROM friends 
    WHERE (user_id = ${userId} AND friend_id = ${friendId}) 
       OR (user_id = ${friendId} AND friend_id = ${userId})
    LIMIT 1
  `)

  if (!existingFriendship) {
    logger.info('Users are not friends')
    return false
  }

  // Remove both directions of the friendship
  await pool.transaction(async (connection) => {
    await connection.query(sql.unsafe`
      DELETE FROM friends 
      WHERE (user_id = ${userId} AND friend_id = ${friendId}) 
         OR (user_id = ${friendId} AND friend_id = ${userId})
    `)
  })

  logger.info('Friend removed successfully')
  return true
}

export async function getFriendById(userId: string, friendId: string): Promise<FriendDto | null> {
  logger.info({ userId, friendId }, 'Getting friend by ID')

  const friend = await pool.maybeOne(sql.type(UserWithoutPasswordSchema)`
    SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.avatar, u.created_at, u.updated_at
    FROM users u
    INNER JOIN friends f ON (f.user_id = u.id AND f.friend_id = ${userId})
                         OR (f.friend_id = u.id AND f.user_id = ${userId})
    WHERE u.id = ${friendId} AND u.id != ${userId}
  `)

  if (!friend) {
    return null
  }

  return {
    id: friend.id,
    firstName: friend.firstName,
    lastName: friend.lastName,
    email: friend.email,
    avatar: friend.avatar,
  }
}
