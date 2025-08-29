import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Calendar, BarChart3, FileText } from 'lucide-react'
import { PostDto } from '@/models'
import api from '@/net/api'
import Image from 'next/image'

interface MiniPostProps {
  post: PostDto
}

const MiniPost: React.FC<MiniPostProps> = ({ post }) => {
  const getPostTypeIcon = () => {
    switch (post.type) {
      case 'event':
        return <Calendar className="h-3 w-3 text-blue-600" />
      case 'news':
        return <FileText className="h-3 w-3 text-green-600" />
      case 'poll':
        return <BarChart3 className="h-3 w-3 text-purple-600" />
    }
  }

  const renderMiniMedia = () => {
    if (post.type === 'poll') return null

    return (
      <>
        {post.uploadedPhoto && (
          <div className="relative rounded overflow-hidden mt-2">
            <Image
              src={api.files.getFileUrl(post.uploadedPhoto)}
              alt="Post image"
              className="w-full object-cover max-h-20"
              width={300}
              height={80}
            />
          </div>
        )}
      </>
    )
  }

  const renderMiniPollOptions = () => {
    if (post.type !== 'poll') return null

    const totalVotes = post.pollOptions.reduce((sum, option) => sum + option.votes, 0)

    return (
      <div className="space-y-2 mt-2">
        {post.pollOptions.map((option) => {
          const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0

          return (
            <div key={option.optionId} className="space-y-1">
              <div className="p-2 bg-gray-50 rounded border">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-gray-700 truncate">{option.optionText}</span>
                  <span className="text-xs text-gray-500 ml-2">
                    {percentage.toFixed(0)}% ({option.votes})
                  </span>
                </div>
                <Progress value={percentage} className="h-1" />
              </div>
            </div>
          )
        })}
        <div className="text-xs text-gray-400 text-center">
          {totalVotes} vote{totalVotes !== 1 ? 's' : ''}
        </div>
      </div>
    )
  }

  return (
    <div className="hover:bg-gray-50 cursor-pointer p-3 rounded-md border-b border-gray-100 last:border-b-0">
      {/* Author info */}
      <div className="flex items-center space-x-2 mb-2">
        <Avatar className="h-6 w-6">
          {post.author.avatar ? (
            <AvatarImage
              src={api.files.getFileUrl(post.author.avatar)}
              alt={`${post.author.firstName} ${post.author.lastName}`}
            />
          ) : (
            <AvatarFallback className="text-xs">
              {post.author.firstName.charAt(0)}
              {post.author.lastName.charAt(0)}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium truncate">
              {post.author.firstName} {post.author.lastName}
            </span>
            <div className="flex items-center space-x-1">{getPostTypeIcon()}</div>
          </div>
          <div className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</div>
        </div>
      </div>

      {/* Post content */}
      <div className="mb-2">
        <p className="text-xs text-gray-700 line-clamp-2 leading-relaxed">{post.description}</p>
      </div>

      {/* Mini media preview */}
      {renderMiniMedia()}

      {/* Mini poll options */}
      {renderMiniPollOptions()}

      {/* Engagement stats (non-interactive) */}
      <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
        <div className="text-xs text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</div>
      </div>
    </div>
  )
}

export default MiniPost
