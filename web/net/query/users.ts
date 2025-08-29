import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/net/api'
import { type UpdateProfileDto } from '@/models'

const QUERY_KEY_USERS = 'users'
const QUERY_KEY_MY_PROFILE = 'my-profile'

export function useMyProfile() {
  return useQuery({
    queryKey: [QUERY_KEY_MY_PROFILE],
    queryFn: () => api.users.getMyProfile(),
    retry: 2,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (updates: UpdateProfileDto) => api.users.updateMyProfile(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_MY_PROFILE] })
    },
  })
}

export function useFileUpload() {
  return useMutation({
    mutationFn: (file: File) => api.files.uploadFile(file),
  })
}

export function useLogin() {
  return useMutation({
    mutationFn: (credentials: { username: string; password: string }) => api.users.login(credentials),
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: (userData: { username: string; firstName: string; lastName: string; password: string }) =>
      api.users.register(userData),
  })
}

export function useProfileByUserId(userId: string) {
  return useQuery({
    queryKey: [QUERY_KEY_USERS, userId],
    queryFn: () => api.users.getProfileByUserId(userId),
  })
}
