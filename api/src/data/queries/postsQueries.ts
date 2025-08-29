import { sql } from 'slonik'
import pool from '../client.js'
import { type Post, PostSchema, type Comment, CommentSchema, LikeSchema, PollOptionVoteSchema } from '../schema.js'
import type { PostFormDto, PostDto, CommentDto, PollOptionDto } from '../../models/post.js'
import { z } from 'zod'
import { PostFeedItemSchema, CommentSelectSchema, PollOptionSelectSchema } from '../projections/post.js'

export async function createPost(authorId: string, postData: PostFormDto): Promise<Post | null> {
  const { type, description } = postData

  const newPost = await pool.one(sql.type(PostSchema)`
    INSERT INTO posts (
      id,
      type,
      description,
      author_id,
      posted_datetime,
      likes,
      shares
    ) VALUES (
      gen_random_uuid(),
      ${type},
      ${description},
      ${authorId},
      CURRENT_TIMESTAMP,
      0,
      0
    )
    RETURNING
      id,
      type,
      description,
      author_id,
      posted_datetime,
      likes,
      shares
  `)

  if (type === 'event') {
    await pool.query(sql.unsafe`
      INSERT INTO events (post_id, photo_uploaded, location)
      VALUES (${newPost.id}, ${postData.uploadedPhoto || null}, ${postData.location || ''})
    `)
  } else if (type === 'news') {
    await pool.query(sql.unsafe`
      INSERT INTO news (post_id, photo_uploaded, video_uploaded)
      VALUES (${newPost.id}, ${postData.uploadedPhoto || null}, ${postData.uploadedVideo || null})
    `)
  } else if (type === 'poll') {
    await pool.query(sql.unsafe`
      INSERT INTO polls (post_id, type)
      VALUES (${newPost.id}, ${'standard'})
    `)

    if (postData.pollOptions && postData.pollOptions.length > 0) {
      for (const option of postData.pollOptions) {
        await pool.query(sql.unsafe`
          INSERT INTO poll_options (id, poll_id, option_text)
          VALUES (gen_random_uuid(), ${newPost.id}, ${option.optionText})
        `)
      }
    }
  }

  return newPost
}

export async function getPostsFeed(userId: string): Promise<PostDto[]> {
  const posts = await pool.any(sql.type(PostFeedItemSchema)`
    SELECT 
      p.id,
      p.type,
      p.description,
      p.author_id as "authorId",
      p.posted_datetime as "createdAt",
      p.posted_datetime as "updatedAt",
      p.likes as "likeCount",
      p.shares as "shareCount",
      CASE 
        WHEN EXISTS (
          SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ${userId}
        ) THEN true
        ELSE false
      END as "isLiked",
      u.first_name as "authorFirstName",
      u.last_name as "authorLastName",
      u.avatar as "authorAvatar",
      e.photo_uploaded as "eventPhoto",
      e.location as "eventLocation",
      n.photo_uploaded as "newsPhoto",
      n.video_uploaded as "newsVideo",
      COALESCE((SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id), 0) as "commentsCount"
    FROM posts p
    JOIN users u ON p.author_id = u.id
    LEFT JOIN events e ON p.id = e.post_id
    LEFT JOIN news n ON p.id = n.post_id
    ORDER BY p.posted_datetime DESC
    LIMIT 50
  `)

  const result: PostDto[] = []

  for (const post of posts) {
    let pollOptions: readonly PollOptionDto[] = []
    if (post.type === 'poll') {
      pollOptions = await getPollOptionsByPostId(post.id)
    }

    const basePostDto = {
      id: post.id,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      likeCount: post.likeCount,
      commentsCount: parseInt(post.commentsCount.toString()) || 0,
      shareCount: post.shareCount,
      isLiked: post.isLiked,
      author: {
        id: post.authorId,
        firstName: post.authorFirstName,
        lastName: post.authorLastName,
        avatar: post.authorAvatar,
      },
    }

    let postDto: PostDto
    if (post.type === 'event') {
      postDto = {
        ...basePostDto,
        type: 'event',
        description: post.description,
        location: post.eventLocation,
        uploadedPhoto: post.eventPhoto,
      }
    } else if (post.type === 'news') {
      postDto = {
        ...basePostDto,
        type: 'news',
        description: post.description,
        uploadedPhoto: post.newsPhoto,
        uploadedVideo: post.newsVideo,
      }
    } else {
      postDto = {
        ...basePostDto,
        type: 'poll',
        description: post.description,
        pollOptions,
      }
    }

    result.push(postDto)
  }

  return result
}

export async function getPostsByUserId(userId: string): Promise<PostDto[]> {
  const posts = await pool.any(sql.type(PostFeedItemSchema)`
    SELECT 
      p.id,
      p.type,
      p.description,
      p.author_id as "authorId",
      p.posted_datetime as "createdAt",
      p.posted_datetime as "updatedAt",
      p.likes as "likeCount",
      p.shares as "shareCount",
      CASE 
        WHEN EXISTS (
          SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ${userId}
        ) THEN true
        ELSE false
      END as "isLiked",
      u.first_name as "authorFirstName",
      u.last_name as "authorLastName",
      u.avatar as "authorAvatar",
      e.photo_uploaded as "eventPhoto",
      e.location as "eventLocation",
      n.photo_uploaded as "newsPhoto",
      n.video_uploaded as "newsVideo",
      COALESCE((SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id), 0) as "commentsCount"
    FROM posts p
    JOIN users u ON p.author_id = u.id
    LEFT JOIN events e ON p.id = e.post_id
    LEFT JOIN news n ON p.id = n.post_id
    WHERE p.author_id = ${userId}
    ORDER BY p.posted_datetime DESC
  `)

  const result: PostDto[] = []

  for (const post of posts) {
    let pollOptions: readonly PollOptionDto[] = []
    if (post.type === 'poll') {
      pollOptions = await getPollOptionsByPostId(post.id)
    }

    const basePostDto = {
      id: post.id,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      likeCount: post.likeCount,
      commentsCount: parseInt(post.commentsCount.toString()) || 0,
      shareCount: post.shareCount,
      isLiked: post.isLiked,
      author: {
        id: post.authorId,
        firstName: post.authorFirstName,
        lastName: post.authorLastName,
        avatar: post.authorAvatar,
      },
    }

    let postDto: PostDto
    if (post.type === 'event') {
      postDto = {
        ...basePostDto,
        type: 'event',
        description: post.description,
        location: post.eventLocation,
        uploadedPhoto: post.eventPhoto,
      }
    } else if (post.type === 'news') {
      postDto = {
        ...basePostDto,
        type: 'news',
        description: post.description,
        uploadedPhoto: post.newsPhoto,
        uploadedVideo: post.newsVideo,
      }
    } else {
      postDto = {
        ...basePostDto,
        type: 'poll',
        description: post.description,
        pollOptions,
      }
    }

    result.push(postDto)
  }

  return result
}

export async function getCommentsByPostId(postId: string): Promise<CommentDto[]> {
  const comments = await pool.any(sql.type(CommentSelectSchema)`
    SELECT 
      c.id,
      c.content,
      c.author_id as "authorId",
      u.first_name,
      u.last_name,
      u.avatar,
      c.created_at as "createdAt"
    FROM comments c
    JOIN users u ON c.author_id = u.id
    WHERE c.post_id = ${postId}
    ORDER BY c.created_at DESC
  `)

  return comments.map((comment) => ({
    id: comment.id,
    content: comment.content,
    authorId: comment.authorId,
    firstName: comment.firstName,
    lastName: comment.lastName,
    avatar: comment.avatar,
    createdAt: comment.createdAt.toISOString(),
  }))
}

export async function getPollOptionsByPostId(postId: string): Promise<readonly PollOptionDto[]> {
  const options = await pool.any(sql.type(PollOptionSelectSchema)`
    SELECT 
      po.id as option_id,
      po.option_text,
      COUNT(pov.user_id) as votes
    FROM poll_options po
    LEFT JOIN poll_option_votes pov ON po.id = pov.option_id
    WHERE po.poll_id = ${postId}
    GROUP BY po.id, po.option_text
    ORDER BY po.option_text
  `)

  return options.map((option) => ({
    optionId: option.optionId,
    optionText: option.optionText,
    votes: parseInt(option.votes.toString()) || 0,
  }))
}

export async function likePost(postId: string, userId: string): Promise<boolean> {
  try {
    const existingLike = await pool.maybeOne(sql.type(LikeSchema)`
      SELECT * FROM likes 
      WHERE post_id = ${postId} AND user_id = ${userId}
    `)

    if (existingLike) {
      await pool.query(sql.unsafe`
        DELETE FROM likes 
        WHERE post_id = ${postId} AND user_id = ${userId}
      `)

      await pool.query(sql.unsafe`
        UPDATE posts 
        SET likes = likes - 1 
        WHERE id = ${postId}
      `)

      return false
    } else {
      await pool.query(sql.unsafe`
        INSERT INTO likes (post_id, user_id)
        VALUES (${postId}, ${userId})
      `)

      await pool.query(sql.unsafe`
        UPDATE posts 
        SET likes = likes + 1 
        WHERE id = ${postId}
      `)

      return true
    }
  } catch (error) {
    console.error('Error toggling like:', error)
    throw error
  }
}

export async function addComment(postId: string, authorId: string, content: string): Promise<Comment | null> {
  const newComment = await pool.one(sql.type(CommentSchema)`
    INSERT INTO comments (
      id,
      post_id,
      author_id,
      content,
      created_at
    ) VALUES (
      gen_random_uuid(),
      ${postId},
      ${authorId},
      ${content},
      CURRENT_TIMESTAMP
    )
    RETURNING
      id,
      post_id,
      author_id,
      content,
      created_at
  `)

  return newComment
}

export async function sharePost(postId: string): Promise<boolean> {
  try {
    await pool.query(sql.unsafe`
      UPDATE posts 
      SET shares = shares + 1 
      WHERE id = ${postId}
    `)
    return true
  } catch (error) {
    console.error('Error sharing post:', error)
    return false
  }
}

export async function getPostById(postId: string): Promise<Post | null> {
  const post = await pool.maybeOne(sql.type(PostSchema)`
    SELECT * FROM posts WHERE id = ${postId}
  `)
  return post ?? null
}

export async function votePollOption(optionId: string, userId: string): Promise<boolean> {
  try {
    const existingVote = await pool.maybeOne(sql.type(PollOptionVoteSchema)`
      SELECT * FROM poll_option_votes 
      WHERE option_id = ${optionId} AND user_id = ${userId}
    `)

    if (existingVote) {
      // Remove existing vote
      await pool.query(sql.unsafe`
        DELETE FROM poll_option_votes 
        WHERE option_id = ${optionId} AND user_id = ${userId}
      `)
      return false
    } else {
      // Add new vote
      await pool.query(sql.unsafe`
        INSERT INTO poll_option_votes (option_id, user_id)
        VALUES (${optionId}, ${userId})
      `)
      return true
    }
  } catch (error) {
    console.error('Error toggling poll vote:', error)
    throw error
  }
}

export async function getPollOptionById(optionId: string): Promise<{ id: string; pollId: string } | null> {
  const option = await pool.maybeOne(sql.unsafe`
    SELECT id, poll_id FROM poll_options WHERE id = ${optionId}
  `)
  return option ? { id: option.id, pollId: option.pollId } : null
}

export async function getTrendingPosts(userId: string): Promise<PostDto[]> {
  // Get trending posts of each type (3 of each)
  const trendingPosts = await pool.any(sql.type(PostFeedItemSchema)`
    WITH post_interactions AS (
      SELECT 
        p.id,
        p.type,
        p.description,
        p.author_id as "authorId",
        p.posted_datetime as "createdAt",
        p.posted_datetime as "updatedAt",
        p.likes as "likeCount",
        p.shares as "shareCount",
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ${userId}
          ) THEN true
          ELSE false
        END as "isLiked",
        u.first_name as "authorFirstName",
        u.last_name as "authorLastName",
        u.avatar as "authorAvatar",
        e.photo_uploaded as "eventPhoto",
        e.location as "eventLocation",
        n.photo_uploaded as "newsPhoto",
        n.video_uploaded as "newsVideo",
        COALESCE((SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id), 0) as "commentsCount",
        (
          p.likes + 
          p.shares + 
          COALESCE((SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id), 0) +
          CASE 
            WHEN p.type = 'poll' THEN 
              COALESCE((
                SELECT COUNT(*) 
                FROM poll_option_votes pov 
                JOIN poll_options po ON pov.option_id = po.id 
                WHERE po.poll_id = p.id
              ), 0)
            ELSE 0
          END
        ) as total_interactions,
        ROW_NUMBER() OVER (PARTITION BY p.type ORDER BY (
          p.likes + 
          p.shares + 
          COALESCE((SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id), 0) +
          CASE 
            WHEN p.type = 'poll' THEN 
              COALESCE((
                SELECT COUNT(*) 
                FROM poll_option_votes pov 
                JOIN poll_options po ON pov.option_id = po.id 
                WHERE po.poll_id = p.id
              ), 0)
            ELSE 0
          END
        ) DESC) as rn
      FROM posts p
      JOIN users u ON p.author_id = u.id
      LEFT JOIN events e ON p.id = e.post_id
      LEFT JOIN news n ON p.id = n.post_id
    )
    SELECT 
      id,
      type,
      description,
      "authorId",
      "createdAt",
      "updatedAt",
      "likeCount",
      "shareCount",
      "isLiked",
      "authorFirstName",
      "authorLastName",
      "authorAvatar",
      "eventPhoto",
      "eventLocation",
      "newsPhoto",
      "newsVideo",
      "commentsCount"
    FROM post_interactions
    WHERE rn <= 3
    ORDER BY type, total_interactions DESC
  `)

  const result: PostDto[] = []

  for (const post of trendingPosts) {
    let pollOptions: readonly PollOptionDto[] = []
    if (post.type === 'poll') {
      pollOptions = await getPollOptionsByPostId(post.id)
    }

    const basePostDto = {
      id: post.id,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      likeCount: post.likeCount,
      commentsCount: parseInt(post.commentsCount.toString()) || 0,
      shareCount: post.shareCount,
      isLiked: post.isLiked,
      author: {
        id: post.authorId,
        firstName: post.authorFirstName,
        lastName: post.authorLastName,
        avatar: post.authorAvatar,
      },
    }

    let postDto: PostDto
    if (post.type === 'event') {
      postDto = {
        ...basePostDto,
        type: 'event',
        description: post.description,
        location: post.eventLocation,
        uploadedPhoto: post.eventPhoto,
      }
    } else if (post.type === 'news') {
      postDto = {
        ...basePostDto,
        type: 'news',
        description: post.description,
        uploadedPhoto: post.newsPhoto,
        uploadedVideo: post.newsVideo,
      }
    } else {
      postDto = {
        ...basePostDto,
        type: 'poll',
        description: post.description,
        pollOptions,
      }
    }

    result.push(postDto)
  }

  return result
}

export async function deletePost(postId: string, userId: string): Promise<boolean> {
  try {
    // First, verify the post exists and belongs to the user
    const post = await pool.maybeOne(sql.type(PostSchema)`
      SELECT * FROM posts WHERE id = ${postId} AND author_id = ${userId}
    `)

    if (!post) {
      return false // Post doesn't exist or doesn't belong to user
    }

    // Delete in order to avoid foreign key constraint violations

    // 1. Delete poll option votes (if it's a poll)
    if (post.type === 'poll') {
      await pool.query(sql.unsafe`
        DELETE FROM poll_option_votes 
        WHERE option_id IN (
          SELECT id FROM poll_options WHERE poll_id = ${postId}
        )
      `)

      // 2. Delete poll options
      await pool.query(sql.unsafe`
        DELETE FROM poll_options WHERE poll_id = ${postId}
      `)

      // 3. Delete poll record
      await pool.query(sql.unsafe`
        DELETE FROM polls WHERE post_id = ${postId}
      `)
    }

    // 4. Delete event record (if it's an event)
    if (post.type === 'event') {
      await pool.query(sql.unsafe`
        DELETE FROM events WHERE post_id = ${postId}
      `)
    }

    // 5. Delete news record (if it's news)
    if (post.type === 'news') {
      await pool.query(sql.unsafe`
        DELETE FROM news WHERE post_id = ${postId}
      `)
    }

    // 6. Delete comments
    await pool.query(sql.unsafe`
      DELETE FROM comments WHERE post_id = ${postId}
    `)

    // 7. Delete likes
    await pool.query(sql.unsafe`
      DELETE FROM likes WHERE post_id = ${postId}
    `)

    // 8. Finally, delete the post itself
    await pool.query(sql.unsafe`
      DELETE FROM posts WHERE id = ${postId}
    `)

    return true
  } catch (error) {
    console.error('Error deleting post:', error)
    throw error
  }
}
