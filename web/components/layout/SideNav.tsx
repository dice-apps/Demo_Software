'use client'

import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { HomeIcon, BellIcon, MessageIcon } from '@/components/icons/SocialIcons'
import { Users } from 'lucide-react'
import api from '@/net/api'
import { useFriendSuggestions } from '@/net/query/friends'
import { useMyProfile } from '@/net/query/users'
import { usePathname } from 'next/navigation'

const navItems = [
  { label: 'Home', icon: HomeIcon, href: '/app' },
  { label: 'Friends', icon: Users, href: '/app/friends' },
  { label: 'Messages', icon: MessageIcon, href: '/app/messages' },
  { label: 'Notifications', icon: BellIcon, href: '/app/notifications' },
]

export default function SideNav() {
  const { data: user } = useMyProfile()
  const { data: friendSuggestions } = useFriendSuggestions()

  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/app') {
      return pathname === '/app'
    }
    return pathname.startsWith(href)
  }

  return (
    <div className="w-64 hidden md:block h-full overflow-y-auto py-6 px-4 border-r border-gray-200 bg-white">
      {/* User Profile Section */}
      {user && (
        <Link href="/app/profile" className="flex items-center space-x-3 mb-8 pb-4 border-b">
          <Avatar className="h-10 w-10">
            {user.avatar ? (
              <AvatarImage src={api.files.getFileUrl(user.avatar)} alt={`${user.firstName} ${user.lastName}`} />
            ) : (
              <AvatarFallback className="bg-blue-100 text-blue-600">
                {user.firstName[0]}
                {user.lastName ? user.lastName[0] : ''}
              </AvatarFallback>
            )}
          </Avatar>
          <div>
            <div className="font-medium">
              {user.firstName} {user.lastName}
            </div>
            <div className="text-xs text-gray-500">View your profile</div>
          </div>
        </Link>
      )}

      {/* Main Navigation */}
      <nav className="mb-8 pb-4 border-b">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.label}>
                <Link href={item.href}>
                  <div
                    className={cn(
                      'flex items-center space-x-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100 transition-colors',
                      active && 'bg-blue-50 text-blue-600 font-medium',
                    )}>
                    <Icon className={cn('h-5 w-5', active ? 'text-blue-600' : 'text-gray-500')} />
                    <span>{item.label}</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Friend Suggestions */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3 px-3">People you may know</h3>
        <ul className="space-y-3">
          {friendSuggestions?.map((friend) => {
            const fullName = `${friend.firstName} ${friend.lastName}`.trim()
            return (
              <li key={friend.id}>
                <Link href={`/app/profile/${friend.id}`}>
                  <div className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors">
                    <Avatar className="h-8 w-8">
                      {friend.avatar ? (
                        <AvatarImage src={api.files.getFileUrl(friend.avatar)} alt={fullName} />
                      ) : (
                        <AvatarFallback>
                          {friend.firstName.charAt(0)}
                          {friend.lastName ? friend.lastName.charAt(0) : ''}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <span className="text-sm">{fullName}</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
