import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { zBody } from '../utils/validators.js'
import { getUserIdFromSession } from '../utils/jwtHelpers.js'
import { postFormDtoSchema, commentFormDtoSchema, type PostDto, type CommentDto } from '../models/post.js'
import {
  createPost,
  getPostsFeed,
  likePost,
  addComment,
  sharePost,
  getPostById,
  votePollOption,
  getPollOptionById,
  getPostsByUserId,
  getCommentsByPostId,
  getTrendingPosts,
  deletePost,
} from '../data/queries/postsQueries.js'
import type { HonoVariables } from '../type.js'

const postsRouter = new Hono<{ Variables: HonoVariables }>()

postsRouter.post('/', zBody(postFormDtoSchema), async (c) => {
  const userId = getUserIdFromSession(c)!
  const postData = await c.req.valid('json')

  if (postData.type === 'poll' && (!postData.pollOptions || postData.pollOptions.length < 2)) {
    throw new HTTPException(400, {
      message: 'Poll posts must have at least 2 poll options',
    })
  }

  const newPost = await createPost(userId, postData)

  if (!newPost) {
    throw new HTTPException(500, {
      message: 'Failed to create post',
    })
  }

  return c.json(
    {
      message: 'Post created successfully',
      post: newPost,
    },
    201,
  )
})

postsRouter.get('/feed', async (c) => {
  const userId = getUserIdFromSession(c)!

  const posts = await getPostsFeed(userId)

  return c.json<PostDto[]>(posts)
})

postsRouter.get('/trending', async (c) => {
  const userId = getUserIdFromSession(c)!

  const posts = await getTrendingPosts(userId)

  return c.json<PostDto[]>(posts)
})

postsRouter.get('/', async (c) => {
  const userId = getUserIdFromSession(c)!
  const posts = await getPostsByUserId(userId)

  return c.json<PostDto[]>(posts)
})

postsRouter.get('/users/:userId', async (c) => {
  const userId = c.req.param('userId')
  const posts = await getPostsByUserId(userId)

  return c.json<PostDto[]>(posts)
})

postsRouter.post('/:id/like', async (c) => {
  try {
    const userId = getUserIdFromSession(c)!
    const postId = c.req.param('id')

    const post = await getPostById(postId)
    if (!post) {
      throw new HTTPException(404, {
        message: 'Post not found',
      })
    }

    const isLiked = await likePost(postId, userId)

    return c.json({
      message: isLiked ? 'Post liked successfully' : 'Post unliked successfully',
      liked: isLiked,
    })
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error
    }
    console.error('Error toggling like:', error)
    throw new HTTPException(500, {
      message: 'Failed to toggle like',
    })
  }
})

postsRouter.post('/:id/comment', zBody(commentFormDtoSchema), async (c) => {
  try {
    const userId = getUserIdFromSession(c)!
    const postId = c.req.param('id')
    const { content } = await c.req.valid('json')

    const post = await getPostById(postId)
    if (!post) {
      throw new HTTPException(404, {
        message: 'Post not found',
      })
    }

    const newComment = await addComment(postId, userId, content)

    if (!newComment) {
      throw new HTTPException(500, {
        message: 'Failed to add comment',
      })
    }

    return c.json(
      {
        message: 'Comment added successfully',
        comment: newComment,
      },
      201,
    )
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error
    }
    console.error('Error adding comment:', error)
    throw new HTTPException(500, {
      message: 'Failed to add comment',
    })
  }
})

postsRouter.get('/:id/comments', async (c) => {
  const postId = c.req.param('id')

  const post = await getPostById(postId)
  if (!post) {
    throw new HTTPException(404, {
      message: 'Post not found',
    })
  }

  const comments = await getCommentsByPostId(postId)

  return c.json<CommentDto[]>(comments)
})

postsRouter.post('/:id/share', async (c) => {
  const postId = c.req.param('id')

  const post = await getPostById(postId)
  if (!post) {
    throw new HTTPException(404, {
      message: 'Post not found',
    })
  }

  const success = await sharePost(postId)

  if (!success) {
    throw new HTTPException(500, {
      message: 'Failed to share post',
    })
  }

  return c.json({
    message: 'Post shared successfully',
  })
})

postsRouter.post('/:id/vote/:optionId', async (c) => {
  const userId = getUserIdFromSession(c)!
  const postId = c.req.param('id')
  const optionId = c.req.param('optionId')

  const post = await getPostById(postId)
  if (!post) {
    throw new HTTPException(404, {
      message: 'Post not found',
    })
  }

  if (post.type !== 'poll') {
    throw new HTTPException(400, {
      message: 'Can only vote on poll posts',
    })
  }

  const option = await getPollOptionById(optionId)
  if (!option) {
    throw new HTTPException(404, {
      message: 'Poll option not found',
    })
  }

  if (option.pollId !== postId) {
    throw new HTTPException(400, {
      message: 'Poll option does not belong to this post',
    })
  }

  const isVoted = await votePollOption(optionId, userId)

  return c.json({
    message: isVoted ? 'Vote added successfully' : 'Vote removed successfully',
    voted: isVoted,
  })
})

postsRouter.delete('/:id', async (c) => {
  const userId = getUserIdFromSession(c)!
  const postId = c.req.param('id')

  const success = await deletePost(postId, userId)

  if (!success) {
    throw new HTTPException(404, {
      message: 'Post not found or you do not have permission to delete this post',
    })
  }

  return c.json({
    message: 'Post deleted successfully',
  })
})

export default postsRouter
