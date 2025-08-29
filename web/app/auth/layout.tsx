'use client'

import { useAuthInitialized, useIsAuthenticated } from '@/stores/authStore'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter()
  const isAuthenticated = useIsAuthenticated()
  const isInitialized = useAuthInitialized()

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      router.push('/app')
    }
  }, [isAuthenticated, router, isInitialized])

  return <>{children}</>
}

export default AuthLayout
