'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTrendingPosts } from '@/net/query/posts'
import MiniPost from '@/components/feed/MiniPost'

const RightSidebar: React.FC = () => {
  const { data: trendingPosts, isLoading } = useTrendingPosts()

  return (
    <div className="w-80 hidden lg:block space-y-6 py-6 px-2 overflow-y-visible h-full">
      {/* Trending Posts */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Trending Posts</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 px-0">
          {isLoading ? (
            <div className="px-4 py-6 text-center text-gray-500 text-sm">Loading trending posts...</div>
          ) : trendingPosts && trendingPosts.length > 0 ? (
            <div className="space-y-0">
              {trendingPosts.slice(0, 5).map((post) => (
                <MiniPost key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="px-4 py-6 text-center text-gray-500 text-sm">No trending posts available</div>
          )}

          {trendingPosts && trendingPosts.length > 5 && (
            <div className="px-4 pt-2">
              <Button variant="ghost" size="sm" className="w-full text-blue-600">
                Show more
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer Links */}
      <div className="text-xs text-gray-500 space-y-2 px-4">
        <div className="flex flex-wrap gap-x-2">
          <a href="#" className="hover:underline">
            About
          </a>
          <a href="#" className="hover:underline">
            Help Center
          </a>
          <a href="#" className="hover:underline">
            Terms of Service
          </a>
          <a href="#" className="hover:underline">
            Privacy Policy
          </a>
          <a href="#" className="hover:underline">
            Cookie Policy
          </a>
          <a href="#" className="hover:underline">
            Accessibility
          </a>
        </div>
        <div>© 2023 Connect with People, Inc.</div>
      </div>
    </div>
  )
}

export default RightSidebar
