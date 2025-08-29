import { camelCase, snakeCase } from 'change-case'

export const snakeToCamel = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map((v) => snakeToCamel(v))
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      acc[camelCase(key)] = snakeToCamel(obj[key])
      return acc
    }, {} as any)
  }
  return obj
}

export const camelToSnake = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map((v) => camelToSnake(v))
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      acc[snakeCase(key)] = camelToSnake(obj[key])
      return acc
    }, {} as any)
  }
  return obj
}
