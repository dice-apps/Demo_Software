'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { usePostsByUserId } from '@/net/query/posts'
import { useMyProfile, useProfileByUserId } from '@/net/query/users'
import { useParams } from 'next/navigation'
import api from '@/net/api'
import Page from '@/components/layout/Page'
import Post from '@/components/feed/Post'
import RelationshipButton from '@/components/common/RelationshipButton'

export default function ProfilePage() {
  const { id } = useParams()

  const { data: myProfile, isLoading: isLoadingMyProfile } = useMyProfile()
  const { data: profile, isLoading: isLoadingProfile } = useProfileByUserId(id as string)
  const { data: posts, isLoading: isLoadingPosts, refetch: refetchPosts } = usePostsByUserId(id as string)

  const handleRelationshipChange = () => {
    refetchPosts()
  }

  if (isLoadingProfile || !profile || isLoadingMyProfile) {
    return (
      <Page>
        <div className="flex items-center justify-center h-32">
          <div className="text-gray-500">Loading profile...</div>
        </div>
      </Page>
    )
  }

  return (
    <Page>
      <Card className="mb-6">
        <CardHeader className="flex flex-col sm:flex-row items-start justify-between space-y-4 sm:space-y-0 pb-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-3 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <Avatar className="h-16 w-16 sm:h-20 sm:w-20">
              {profile?.avatar ? (
                <AvatarImage src={api.files.getFileUrl(profile.avatar)} alt={profile.firstName} />
              ) : (
                <AvatarFallback>{profile?.firstName?.charAt(0)}</AvatarFallback>
              )}
            </Avatar>
            <div className="text-center sm:text-left">
              <div className="flex items-center gap-3 justify-center sm:justify-start mb-1">
                <h1 className="text-xl sm:text-2xl font-normal text-center">{`${profile?.firstName} ${profile?.lastName || ''}`}</h1>
              </div>
              <p className="text-muted-foreground text-sm">@{profile?.username}</p>
              <p className="text-sm text-muted-foreground">
                Member since {new Date(profile?.createdAt ?? '').toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="w-full sm:w-auto flex justify-center sm:justify-end">
            {myProfile?.id !== profile?.id && (
              <RelationshipButton
                userId={id as string}
                userFirstName={profile?.firstName}
                onRelationshipChange={handleRelationshipChange}
              />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:flex sm:justify-between gap-4 sm:gap-0 text-center border-t border-gray-100 pt-4">
            <div>
              <div className="font-semibold text-sm sm:text-base">Total Posts</div>
              <div className="text-gray-500">{profile?.postCounts?.totalPosts || 0}</div>
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">Event Posts</div>
              <div className="text-gray-500">{profile?.postCounts?.eventPosts || 0}</div>
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">News Posts</div>
              <div className="text-gray-500">{profile?.postCounts?.newsPosts || 0}</div>
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">Poll Posts</div>
              <div className="text-gray-500">{profile?.postCounts?.pollPosts || 0}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {isLoadingPosts ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500">Loading posts...</div>
          </div>
        ) : posts?.length ? (
          posts.map((post) => <Post key={post.id} post={post} />)
        ) : (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500">No posts yet</div>
          </div>
        )}
      </div>
    </Page>
  )
}
