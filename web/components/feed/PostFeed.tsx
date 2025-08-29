'use client'

import { usePostFeed } from '@/net/query/posts'
import Post from './Post'

const PostFeed: React.FC = () => {
  const { data: posts, isLoading: isLoadingPosts } = usePostFeed()

  if (isLoadingPosts) {
    return <span className="flex justify-center items-center h-full">Loading...</span>
  }

  return <div className="space-y-6">{posts?.map((post) => <Post key={post.id} post={post} />)}</div>
}

export default PostFeed
