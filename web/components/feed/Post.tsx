'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { HeartIcon, ShareIcon, CommentIcon } from '@/components/icons/SocialIcons'
import { MapPin, Calendar, BarChart3, FileText, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PostDto } from '@/models'
import api from '@/net/api'
import Image from 'next/image'
import { useDeletePost, useLikePost, useVoteOnPollOption } from '@/net/query/posts'
import Comments from './Comments'
import { toast } from 'sonner'

interface PostProps {
  post: PostDto
  showDeleteButton?: boolean
}

const Post: React.FC<PostProps> = ({ post, showDeleteButton = false }) => {
  const [showComments, setShowComments] = useState(false)
  const router = useRouter()

  const likeMutation = useLikePost(post?.id)
  const voteMutation = useVoteOnPollOption(post?.id)
  const deleteMutation = useDeletePost()

  const handleLike = () => {
    likeMutation.mutate()
  }

  const handleVote = (optionId: string) => {
    voteMutation.mutate(optionId)
  }

  const handleShare = () => {
    toast.info('Sharing feature coming soon! 🚀')
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      deleteMutation.mutate(post.id)
    }
  }

  const handleAuthorClick = () => {
    router.push(`/app/profile/${post.author.id}`)
  }

  const toggleComments = () => {
    setShowComments(!showComments)
  }

  const getPostTypeIcon = () => {
    switch (post.type) {
      case 'event':
        return <Calendar className="h-4 w-4 text-blue-600" />
      case 'news':
        return <FileText className="h-4 w-4 text-green-600" />
      case 'poll':
        return <BarChart3 className="h-4 w-4 text-purple-600" />
    }
  }

  const getPostTypeLabel = () => {
    switch (post.type) {
      case 'event':
        return 'Event'
      case 'news':
        return 'News'
      case 'poll':
        return 'Poll'
    }
  }

  const renderPollOptions = () => {
    if (post.type !== 'poll') return null

    const totalVotes = post.pollOptions.reduce((sum, option) => sum + option.votes, 0)

    return (
      <div className="space-y-3 mt-3">
        {post.pollOptions.map((option) => {
          const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0

          return (
            <div key={option.optionId} className="space-y-1">
              <Button
                variant="ghost"
                onClick={() => handleVote(option.optionId)}
                disabled={voteMutation.isPending}
                className="w-full justify-start p-3 h-auto border border-gray-200 hover:border-blue-300 hover:bg-blue-50">
                <div className="flex-1 text-left">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">{option.optionText}</span>
                    <span className="text-xs text-gray-500">{option.votes} votes</span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                  <div className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}%</div>
                </div>
              </Button>
            </div>
          )
        })}
        <div className="text-xs text-gray-500 text-center">
          {totalVotes} total vote{totalVotes !== 1 ? 's' : ''}
        </div>
      </div>
    )
  }

  const renderMedia = () => {
    if (post.type === 'poll') return null

    return (
      <>
        {post.uploadedPhoto && (
          <div className="relative rounded-md overflow-hidden mt-3">
            <Image
              src={api.files.getFileUrl(post.uploadedPhoto)}
              alt="Post image"
              className="w-full object-cover max-h-96"
              width={600}
              height={400}
            />
          </div>
        )}

        {post.type === 'news' && post.uploadedVideo && (
          <div className="relative rounded-md overflow-hidden mt-3">
            <video src={api.files.getFileUrl(post.uploadedVideo)} controls className="w-full max-h-96" />
          </div>
        )}
      </>
    )
  }

  const renderEventDetails = () => {
    if (post.type !== 'event') return null

    return (
      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
        <div className="flex items-center space-x-2 text-blue-700">
          <MapPin className="h-4 w-4" />
          <span className="text-sm font-medium">Event Location</span>
        </div>
        {post.location && <p className="text-sm text-blue-600 mt-1 ml-6">{post.location}</p>}
      </div>
    )
  }

  return (
    <Card className="mb-4 overflow-hidden">
      <CardHeader className="p-4 pb-0">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center space-x-3 cursor-pointer rounded-lg p-2 -m-2 transition-all duration-200 hover:shadow-sm"
            onClick={handleAuthorClick}>
            <Avatar className="h-10 w-10">
              {post.author.avatar ? (
                <AvatarImage
                  src={api.files.getFileUrl(post.author.avatar)}
                  alt={`${post.author.firstName} ${post.author.lastName}`}
                />
              ) : (
                <AvatarFallback>
                  {post.author.firstName.charAt(0)}
                  {post.author.lastName.charAt(0)}
                </AvatarFallback>
              )}
            </Avatar>
            <div>
              <div className="font-semibold">
                {post.author.firstName} {post.author.lastName}
              </div>
              <div className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleString()}</div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-xs bg-gray-100 px-2 py-1 rounded-full">
              {getPostTypeIcon()}
              <span className="text-gray-600">{getPostTypeLabel()}</span>
            </div>

            {showDeleteButton && (
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 h-8 w-8"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                title="Delete post">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <p className="text-sm whitespace-pre-line mb-2">{post.description}</p>

        {renderEventDetails()}
        {renderMedia()}
        {renderPollOptions()}
      </CardContent>

      <CardFooter className="px-4 py-2 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Button
            variant="ghost"
            size="sm"
            className={cn('flex items-center gap-1 rounded-full', post.isLiked && 'text-red-500')}
            onClick={handleLike}
            disabled={likeMutation.isPending}>
            <HeartIcon className={cn('h-5 w-5', post.isLiked && 'fill-red-500')} />
            <span>{post.likeCount}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn('flex items-center gap-1 rounded-full', showComments && 'text-blue-500')}
            onClick={toggleComments}>
            <CommentIcon className="h-5 w-5" />
            <span>{post.commentsCount}</span>
          </Button>
          <Button variant="ghost" size="sm" className="flex items-center gap-1 rounded-full" onClick={handleShare}>
            <ShareIcon className="h-5 w-5" />
            <span>{post.shareCount}</span>
          </Button>
        </div>
      </CardFooter>

      {/* Inline Comments Section */}
      {showComments && (
        <div className="border-t border-gray-100">
          <Comments postId={post.id} commentsCount={post.commentsCount} />
        </div>
      )}
    </Card>
  )
}

export default Post
