import type z from 'zod'
import { zValidator } from '@hono/zod-validator'

export function zBody<T extends z.ZodTypeAny>(schema: T) {
  return zValidator('json', schema)
}

export function zQuery<T extends z.ZodTypeAny>(schema: T) {
  return zValidator('query', schema)
}
