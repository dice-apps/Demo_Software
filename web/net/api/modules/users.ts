import apiClient from '@/net/api/client'
import {
  type LoginFormDto,
  type LoginDto,
  type RegisterFormDto,
  type UpdateProfileDto,
  type ProfileDto,
} from '@/models'

const login = async (credentials: LoginFormDto): Promise<LoginDto> => {
  const response = await apiClient.post<LoginDto>('/users/login', credentials)
  return response.data
}

const register = async (userData: RegisterFormDto): Promise<LoginDto> => {
  const response = await apiClient.post<LoginDto>('/users/register', userData)
  return response.data
}

const getMyProfile = async (): Promise<ProfileDto> => {
  const response = await apiClient.get<ProfileDto>('/users/me')
  return response.data
}

const getProfileByUserId = async (userId: string): Promise<ProfileDto> => {
  const response = await apiClient.get<ProfileDto>(`/users/${userId}`)
  return response.data
}

const updateMyProfile = async (updates: UpdateProfileDto): Promise<ProfileDto> => {
  const response = await apiClient.put<ProfileDto>('/users/me', updates)
  return response.data
}

export default {
  login,
  register,
  getMyProfile,
  getProfileByUserId,
  updateMyProfile,
}
