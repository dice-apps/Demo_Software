'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PostInput from '@/components/feed/PostInput'
import { PencilIcon } from 'lucide-react'
import Link from 'next/link'
import { useMyProfile } from '@/net/query/users'
import api from '@/net/api'
import Page from '@/components/layout/Page'
import { useMyPosts } from '@/net/query/posts'
import Post from '@/components/feed/Post'

export default function MyProfilePage() {
  const { data: user, isLoading: isLoadingUser } = useMyProfile()
  const { data: posts, isLoading: isLoadingPosts } = useMyPosts()

  if (isLoadingUser || isLoadingPosts) {
    return <span className="flex justify-center items-center h-full">Loading...</span>
  }

  return (
    <Page>
      <Card className="mb-6">
        <CardHeader className="flex flex-col sm:flex-row items-start justify-between space-y-4 sm:space-y-0 pb-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-3 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <Avatar className="h-16 w-16 sm:h-20 sm:w-20">
              {user?.avatar ? (
                <AvatarImage src={api.files.getFileUrl(user.avatar)} alt={user.firstName} />
              ) : (
                <AvatarFallback>{user?.firstName?.charAt(0)}</AvatarFallback>
              )}
            </Avatar>
            <div className="text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-normal mb-1">{`${user?.firstName} ${user?.lastName || ''}`}</h1>
              <p className="text-muted-foreground text-sm">@{user?.username}</p>
              <p className="text-sm text-muted-foreground">
                Member since {new Date(user?.createdAt ?? '').toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="w-full sm:w-auto flex justify-center sm:justify-end">
            <Link href="/app/profile/edit">
              <Button variant="outline" size="sm">
                <PencilIcon className="h-4 w-4" />
                <span>Edit Details</span>
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:flex sm:justify-between gap-4 sm:gap-0 text-center border-t border-gray-100 pt-4">
            <div>
              <div className="font-semibold text-sm sm:text-base">Total Posts</div>
              <div className="text-gray-500">{user?.postCounts?.totalPosts || 0}</div>
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">Event Posts</div>
              <div className="text-gray-500">{user?.postCounts?.eventPosts || 0}</div>
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">News Posts</div>
              <div className="text-gray-500">{user?.postCounts?.newsPosts || 0}</div>
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">Poll Posts</div>
              <div className="text-gray-500">{user?.postCounts?.pollPosts || 0}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <PostInput />

      <div className="space-y-6">
        {posts?.map((post) => <Post key={post.id} post={post} showDeleteButton={true} />)}
      </div>
    </Page>
  )
}
