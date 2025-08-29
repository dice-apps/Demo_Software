import dotenv from 'dotenv'
dotenv.config()

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serve } from '@hono/node-server'
import type { JwtVariables } from 'hono/jwt'

import { getJwtMiddleware } from './utils/jwtHelpers.js'
import logger, { getPinoLoggerMiddleware } from './utils/logger.js'
import usersRouter from './routers/usersRouter.js'
import postsRouter from './routers/postsRouter.js'
import friendsRouter from './routers/friendsRouter.js'
import fileRouter from './routers/fileRouter.js'
import { HTTPException } from 'hono/http-exception'

type Variables = JwtVariables
const app = new Hono<{ Variables: Variables }>()

const SERVER_HOST = process.env.SERVER_HOST || 'localhost'
const SERVER_PORT = process.env.SERVER_PORT || '8080'
const CORS_ORIGINS = process.env.CORS_ORIGINS?.split(',') || []

app.use(getPinoLoggerMiddleware())
app.use(
  cors({
    origin: CORS_ORIGINS,
    allowHeaders: ['Authorization', 'Content-Type'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  }),
)
app.use(getJwtMiddleware({ excludePaths: ['/api/users/login', '/api/users/register'] }))

app.route('/api/users', usersRouter)
app.route('/api/posts', postsRouter)
app.route('/api/friends', friendsRouter)
app.route('/api/files', fileRouter)

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    logger.error(err.message, err.stack)
    return c.json(
      {
        message: err.message,
      },
      err.status,
    )
  }

  logger.error(err.message, err.stack)
  return c.json(
    {
      message: 'Internal server error',
    },
    500,
  )
})

serve(
  {
    fetch: app.fetch,
    port: parseInt(SERVER_PORT),
  },
  (info) => {
    console.log(`Server is running on http://${SERVER_HOST}:${info.port}`)
  },
)
