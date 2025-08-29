import { getToken } from '@/stores/authStore'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
})

apiClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default apiClient
