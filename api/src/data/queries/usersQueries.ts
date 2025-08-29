import { sql } from 'slonik'
import pool from '../client.js'
import { type User, UserSchema } from '../schema.js'
import logger from '../../utils/logger.js'

export async function getUserByEmail(email: string): Promise<User | null> {
  logger.info({ email }, 'Getting user by email')
  const user = await pool.maybeOne(sql.type(UserSchema)`
    SELECT id, first_name, last_name, email, password_hash, avatar, created_at, updated_at FROM users
    WHERE email = ${email}
  `)

  logger.info({ user }, 'User found')

  return user ?? null
}

export async function getUserById(id: string): Promise<User | null> {
  const user = await pool.maybeOne(sql.type(UserSchema)`
    SELECT * FROM users WHERE id = ${id}
  `)
  return user ?? null
}

export async function createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User | null> {
  const { firstName, lastName, email, passwordHash, avatar = '' } = userData

  const newUser = await pool.one(sql.unsafe`
    INSERT INTO users (
      id,
      first_name,
      last_name,
      email,
      password_hash,
      avatar
    ) VALUES (
      gen_random_uuid(),
      ${firstName},
      ${lastName},
      ${email},
      ${passwordHash},
      ${avatar}
    )
    RETURNING
      id,
      first_name,
      last_name,
      email,
      password_hash,
      avatar,
      created_at,
      updated_at
  `)

  return newUser
}

export async function updateUser(
  id: string,
  updates: { firstName?: string; lastName?: string; avatar?: string },
): Promise<User | null> {
  logger.info({ id, updates }, 'Updating user')

  const setParts = []

  if (updates.firstName !== undefined) {
    setParts.push(sql.fragment`first_name = ${updates.firstName}`)
  }

  if (updates.lastName !== undefined) {
    setParts.push(sql.fragment`last_name = ${updates.lastName}`)
  }

  if (updates.avatar !== undefined) {
    setParts.push(sql.fragment`avatar = ${updates.avatar}`)
  }

  if (setParts.length === 0) {
    return getUserById(id)
  }

  setParts.push(sql.fragment`updated_at = NOW()`)

  const updatedUser = await pool.maybeOne(sql.type(UserSchema)`
    UPDATE users 
    SET ${sql.join(setParts, sql.fragment`, `)}
    WHERE id = ${id}
    RETURNING 
      id,
      first_name,
      last_name,
      email,
      password_hash,
      avatar,
      created_at,
      updated_at
  `)

  logger.info({ updatedUser }, 'User updated')

  return updatedUser ?? null
}

export async function getAllUsers(): Promise<readonly User[]> {
  const users = await pool.any(sql.type(UserSchema)`
    SELECT
      id,
      first_name,
      last_name,
      email,
      password_hash,
      avatar,
      created_at,
      updated_at
    FROM users
  `)
  return users
}

export async function getUserPostCounts(userId: string): Promise<{
  totalPosts: number
  eventPosts: number
  newsPosts: number
  pollPosts: number
}> {
  const result = await pool.one(sql.unsafe`
    SELECT 
      COUNT(*) as total_posts,
      COUNT(CASE WHEN type = 'event' THEN 1 END) as event_posts,
      COUNT(CASE WHEN type = 'news' THEN 1 END) as news_posts,
      COUNT(CASE WHEN type = 'poll' THEN 1 END) as poll_posts
    FROM posts 
    WHERE author_id = ${userId}
  `)

  return {
    totalPosts: parseInt(result.totalPosts.toString()),
    eventPosts: parseInt(result.eventPosts.toString()),
    newsPosts: parseInt(result.newsPosts.toString()),
    pollPosts: parseInt(result.pollPosts.toString()),
  }
}
