import { pino } from 'pino'
import { logger as honoLogger } from 'hono/logger'

const logger = pino({
  level: 'debug',
  redact: ['*.password', '*.passwordHash'],
})

export function getPinoLoggerMiddleware() {
  return honoLogger((message: string, ...rest: string[]) => {
    logger.info(message, ...rest)
  })
}

export default logger
