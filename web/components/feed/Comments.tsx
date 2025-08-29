'use client'

import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send, MessageCircle } from 'lucide-react'
import { useComments, useAddComment } from '@/net/query/posts'
import api from '@/net/api'

interface CommentsProps {
  postId: string
  commentsCount: number
}

const Comments: React.FC<CommentsProps> = ({ postId, commentsCount }) => {
  const [newComment, setNewComment] = useState('')

  const { data: comments = [], isLoading } = useComments(postId)
  const addCommentMutation = useAddComment(postId)

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      await addCommentMutation.mutateAsync(newComment.trim())
      setNewComment('')
    } catch (error) {
      console.error('Failed to add comment:', error)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return 'just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    return `${Math.floor(diffInSeconds / 86400)}d ago`
  }

  return (
    <div className="w-full">
      <div className="max-h-80 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">Comments ({commentsCount})</h3>
          </div>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto max-h-48 min-h-0">
          {isLoading ? (
            <div className="p-4 text-center text-gray-500">Loading comments...</div>
          ) : comments.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p>No comments yet</p>
              <p className="text-sm">Be the first to comment!</p>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    {comment.avatar ? (
                      <AvatarImage
                        src={api.files.getFileUrl(comment.avatar)}
                        alt={`${comment.firstName} ${comment.lastName}`}
                      />
                    ) : (
                      <AvatarFallback className="text-xs">
                        {comment.firstName.charAt(0)}
                        {comment.lastName.charAt(0)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm text-gray-900">
                          {comment.firstName} {comment.lastName}
                        </span>
                        <span className="text-xs text-gray-500">{formatTimeAgo(comment.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-700 break-words">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Comment Form */}
        <div className="p-4 border-t border-gray-100 flex-shrink-0">
          <form onSubmit={handleAddComment} className="flex gap-2">
            <Input
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1"
              disabled={addCommentMutation.isPending}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!newComment.trim() || addCommentMutation.isPending}
              className="px-3">
              {addCommentMutation.isPending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Comments
