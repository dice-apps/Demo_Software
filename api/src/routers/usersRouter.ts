import { Hono } from 'hono'
import { getUserByEmail, getUserById, createUser, updateUser, getUserPostCounts } from '../data/queries/usersQueries.js'
import { createJwtToken, getUserIdFromSession } from '../utils/jwtHelpers.js'
import { hashPassword, verifyPassword } from '../utils/cryptoHelpers.js'
import type { HonoVariables } from '../type.js'
import { HTTPException } from 'hono/http-exception'
import { zBody } from '../utils/validators.js'
import { loginFormDtoSchema, registerFormDtoSchema, updateProfileDtoSchema, type ProfileDto } from '../models/user.js'
import logger from '../utils/logger.js'

const usersRouter = new Hono<{ Variables: HonoVariables }>()

usersRouter.post('/login', zBody(loginFormDtoSchema), async (c) => {
  const { username, password } = await c.req.valid('json')
  const user = await getUserByEmail(username)
  if (!user) {
    throw new HTTPException(401, {
      message: 'User not found',
    })
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash)
  if (!isValidPassword) {
    throw new HTTPException(401, {
      message: 'Invalid password',
    })
  }

  const token = await createJwtToken(user.id)
  return c.json({
    token: token,
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    avatar: user.avatar,
  })
})

usersRouter.post('/register', zBody(registerFormDtoSchema), async (c) => {
  const form = await c.req.valid('json')

  logger.info({ form }, 'Registering user')

  const existingUser = await getUserByEmail(form.username)
  if (existingUser) {
    throw new HTTPException(409, {
      message: 'User already exists',
    })
  }

  const passwordHash = await hashPassword(form.password)

  const newUser = await createUser({
    email: form.username,
    passwordHash,
    firstName: form.firstName,
    lastName: form.lastName,
    avatar: '',
  })

  if (!newUser) {
    throw new HTTPException(500, {
      message: 'Failed to create user',
    })
  }

  const token = await createJwtToken(newUser.id)

  return c.json({
    token: token,
    id: newUser.id,
    firstName: newUser.firstName,
    lastName: newUser.lastName,
    email: newUser.email,
    avatar: newUser.avatar,
  })
})

usersRouter.get('/me', async (c) => {
  const userId = getUserIdFromSession(c)
  const user = await getUserById(userId)
  if (!user) {
    throw new HTTPException(404, {
      message: 'User not found',
    })
  }

  const postCounts = await getUserPostCounts(userId)

  return c.json<ProfileDto>({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.email,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
    postCounts,
  })
})

usersRouter.get('/:id', async (c) => {
  const userId = c.req.param('id')
  const user = await getUserById(userId)
  if (!user) {
    throw new HTTPException(404, {
      message: 'User not found',
    })
  }

  const postCounts = await getUserPostCounts(userId)

  return c.json<ProfileDto>({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.email,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
    postCounts,
  })
})

usersRouter.put('/me', zBody(updateProfileDtoSchema), async (c) => {
  const userId = getUserIdFromSession(c)
  const updates = await c.req.valid('json')

  logger.info({ userId, updates }, 'Updating user profile')

  const updatedUser = await updateUser(userId, updates)
  if (!updatedUser) {
    throw new HTTPException(404, {
      message: 'User not found',
    })
  }

  return c.json({
    id: updatedUser.id,
    firstName: updatedUser.firstName,
    lastName: updatedUser.lastName,
    email: updatedUser.email,
    avatar: updatedUser.avatar,
  })
})

export default usersRouter
