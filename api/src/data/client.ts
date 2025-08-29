import {
  createPool,
  type Interceptor,
  type QueryResultRow,
  SchemaValidationError,
  type QueryContext,
  type Query,
  type Field,
} from 'slonik'
import { createPgDriverFactory } from '@slonik/pg-driver'
import { camelCase, snakeCase } from 'change-case'
import { z } from 'zod'
import logger from '../utils/logger.js'

const CONNECTION_URI = process.env.DATABASE_URL!

const snakeToCamelInterceptor = (): Interceptor => {
  return {
    name: 'snakeToCamelInterceptor',
    transformRow: (executionContext, query, row, fields) => {
      const newRow: QueryResultRow = {}
      for (const key in row) {
        if (Object.prototype.hasOwnProperty.call(row, key)) {
          newRow[camelCase(key)] = row[key]
        }
      }
      return newRow
    },
  }
}

export const transformInputToSnakeCase = (obj: Record<string, any>): Record<string, any> => {
  const newObj: Record<string, any> = {}
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      newObj[snakeCase(key)] = obj[key]
    }
  }

  return newObj
}

const createResultParserInterceptor = (): Interceptor => {
  return {
    name: 'resultParserInterceptor',
    transformRow: (
      executionContext: QueryContext,
      actualQuery: Query,
      row: QueryResultRow,
      fields: readonly Field[],
    ) => {
      const { resultParser } = executionContext

      if (!resultParser) {
        logger.debug('No result parser provided, returning row as-is')
        return row
      }

      logger.debug('Validating row with Zod schema', {
        rowKeys: Object.keys(row),
        queryId: actualQuery.sql.slice(0, 50) + '...',
      })

      const zodSchema = resultParser as z.ZodSchema
      const validationResult = zodSchema.safeParse(row)

      if (!validationResult.success) {
        logger.error(
          {
            query: actualQuery.sql,
            row,
            validationErrors: validationResult.error.issues,
          },
          'Schema validation failed',
        )
        throw new SchemaValidationError(actualQuery, row, validationResult.error.issues)
      }

      logger.debug({ validationResult }, 'Schema validation successful')
      return validationResult.data as QueryResultRow
    },
  }
}

logger.info('Creating database connection pool', {
  connectionUri: CONNECTION_URI.replace(/\/\/.*@/, '//***:***@'), // Hide credentials in logs
})

const pool = await createPool(CONNECTION_URI, {
  driverFactory: createPgDriverFactory(),
  idleTimeout: 10000,
  connectionTimeout: 10000,
  interceptors: [snakeToCamelInterceptor(), createResultParserInterceptor()],
})

logger.info('Database connection pool created successfully')

export default pool
