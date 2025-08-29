import dotenv from 'dotenv'
dotenv.config()

import type { Context, Next } from 'hono'
import { jwt, sign, verify } from 'hono/jwt'
import type { HonoVariables } from '../type.js'
import { HTTPException } from 'hono/http-exception'

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set')
}

export const JWT_SECRET = process.env.JWT_SECRET as string

export async function createJwtToken(userId: string): Promise<string> {
  const token = await sign({ userId }, JWT_SECRET)
  return token
}

export async function verifyJwtToken(token: string): Promise<string> {
  const decoded = await verify(token, JWT_SECRET)
  return decoded.userId as string
}

type GetJwtMiddlewareArgs = {
  excludePaths: string[]
}

export function getJwtMiddleware({ excludePaths }: GetJwtMiddlewareArgs) {
  return async (c: Context, next: Next) => {
    const path = c.req.path
    const method = c.req.method

    if (excludePaths.includes(path)) {
      return next()
    }

    if (method === 'GET' && path.startsWith('/api/files/') && !path.endsWith('/upload')) {
      return next()
    }

    return jwt({ secret: JWT_SECRET })(c, next)
  }
}

export function getUserIdFromSession(c: Context<{ Variables: HonoVariables }>, required: boolean = true): string {
  const payload = c.get('jwtPayload')

  if (!payload && required) {
    throw new HTTPException(401, { message: 'Authentication required' })
  }

  return payload.userId as string
}
