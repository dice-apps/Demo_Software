import dotenv from 'dotenv'
dotenv.config()

import { Hono } from 'hono'
import { promises as fs } from 'fs'
import path from 'path'
import crypto from 'crypto'
import type { HonoVariables } from '../type.js'
import { getUserIdFromSession } from '../utils/jwtHelpers.js'
import { HTTPException } from 'hono/http-exception'

const fileRouter = new Hono<{ Variables: HonoVariables }>()

if (!process.env.STORAGE_DIR) {
  throw new Error('STORAGE_DIR is not set')
}

const STORAGE_DIR = process.env.STORAGE_DIR

fileRouter.get('/:filename', async (c) => {
  const filename = c.req.param('filename')

  try {
    await fs.access(STORAGE_DIR)

    const userDirs = await fs.readdir(STORAGE_DIR)

    for (const userDir of userDirs) {
      const userPath = path.join(STORAGE_DIR, userDir)

      try {
        const stat = await fs.stat(userPath)
        if (stat.isDirectory()) {
          const files = await fs.readdir(userPath)
          const file = files.find((f) => f === filename)

          if (file) {
            const filePath = path.join(userPath, file)
            const fileBuffer = await fs.readFile(filePath)
            const ext = path.extname(file)
            const mimeType = getMimeType(ext)

            return c.body(fileBuffer, 200, {
              'Content-Type': mimeType,
              'Content-Disposition': `inline; filename="${file}"`,
            })
          }
        }
      } catch (error) {
        continue
      }
    }

    throw new HTTPException(404, { message: 'File not found' })
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error
    }
    throw new HTTPException(404, { message: 'File not found' })
  }
})

fileRouter.post('/upload', async (c) => {
  const userId = getUserIdFromSession(c)

  const body = await c.req.parseBody()
  const file = body['file'] as File

  if (!file) {
    throw new HTTPException(400, { message: 'No file provided' })
  }

  try {
    const userDir = path.join(STORAGE_DIR, userId)

    await fs.mkdir(userDir, { recursive: true })

    const generatedKey = crypto.randomBytes(16).toString('hex')

    const originalName = file.name
    const ext = path.extname(originalName)
    const nameWithoutExt = path.basename(originalName, ext)

    const filename = `${nameWithoutExt}-${generatedKey}${ext}`
    const filepath = path.join(userDir, filename)

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    await fs.writeFile(filepath, buffer)

    return c.json({
      message: 'File uploaded successfully',
      key: generatedKey,
      filename: filename,
      originalName: originalName,
    })
  } catch (error) {
    console.error('Upload error:', error)
    throw new HTTPException(500, { message: 'Upload failed' })
  }
})

function getMimeType(ext: string): string {
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.txt': 'text/plain',
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.xml': 'application/xml',
    '.zip': 'application/zip',
    '.mp4': 'video/mp4',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
  }

  return mimeTypes[ext.toLowerCase()] || 'application/octet-stream'
}

export default fileRouter
