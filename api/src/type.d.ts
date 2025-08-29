import type { JwtVariables } from 'hono/jwt'

export type HonoVariables = JwtVariables<{
  userId: string
}>
