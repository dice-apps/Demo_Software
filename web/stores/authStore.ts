import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  _initialized: boolean
  token: string | null
  setAuth: (token: string) => void
  clearAuth: () => void
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      _initialized: false,
      token: null,
      setAuth: (token: string) => set({ token, _initialized: true }),
      clearAuth: () => set({ token: null, _initialized: true }),
    }),
    {
      name: 'auth-storage',
    },
  ),
)

export const useAuthInitialized = () => useAuthStore((state) => !!state._initialized)
export const useAuthToken = () => useAuthStore((state) => state.token)
export const useIsAuthenticated = () => useAuthStore((state) => !!state.token)
export const useSetAuth = () => useAuthStore((state) => state.setAuth)
export const useClearAuth = () => useAuthStore((state) => state.clearAuth)

export const getToken = () => {
  return useAuthStore.getState().token
}
