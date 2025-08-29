'use client'

import Header from '@/components/layout/Header'
import Loading from '@/components/layout/Loading'
import { useMyProfile } from '@/net/query/users'
import { useIsAuthenticated } from '@/stores/authStore'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const ProtectedLayout = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useIsAuthenticated()
  const { isLoading, isError } = useMyProfile()

  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (isError || !isAuthenticated)) {
      router.push('/auth/login')
    }
  }, [isAuthenticated, isLoading, router, isError])

  if (isLoading) {
    return <Loading />
  }

  return (
    <div>
      <Header />
      {children}
    </div>
  )
}

export default ProtectedLayout
