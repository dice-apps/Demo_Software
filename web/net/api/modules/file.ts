import apiClient from '@/net/api/client'
import { type FileUploadResponse } from '@/models'

const uploadFile = async (file: File): Promise<FileUploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post<FileUploadResponse>('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

const getFileUrl = (filename: string): string => {
  return `${apiClient.defaults.baseURL}/files/${filename}`
}

export default {
  uploadFile,
  getFileUrl,
}
