'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar, FileText, BarChart3, Image as ImageIcon, Video, MapPin, Plus, X } from 'lucide-react'
import { useMyProfile, useFileUpload } from '@/net/query/users'
import { useCreatePost } from '@/net/query/posts'
import { PostFormDto } from '@/models'
import api from '@/net/api'
import { toast } from 'sonner'

type PostType = 'news' | 'event' | 'poll'

interface PollOption {
  optionText: string
}

const PostInput: React.FC = () => {
  const { data: user } = useMyProfile()
  const createPostMutation = useCreatePost()
  const fileUploadMutation = useFileUpload()

  const [postType, setPostType] = useState<PostType>('news')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [pollOptions, setPollOptions] = useState<PollOption[]>([{ optionText: '' }, { optionText: '' }])

  // File state
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedPhoto(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedVideo(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setVideoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removePhoto = () => {
    setSelectedPhoto(null)
    setPhotoPreview(null)
  }

  const removeVideo = () => {
    setSelectedVideo(null)
    setVideoPreview(null)
  }

  const addPollOption = () => {
    if (pollOptions.length < 10) {
      setPollOptions([...pollOptions, { optionText: '' }])
    }
  }

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index))
    }
  }

  const updatePollOption = (index: number, value: string) => {
    const updated = [...pollOptions]
    updated[index].optionText = value
    setPollOptions(updated)
  }

  const resetForm = () => {
    setDescription('')
    setLocation('')
    setPollOptions([{ optionText: '' }, { optionText: '' }])
    setSelectedPhoto(null)
    setSelectedVideo(null)
    setPhotoPreview(null)
    setVideoPreview(null)
  }

  const validateForm = (): string | null => {
    if (!description.trim()) {
      return 'Description is required'
    }

    if (postType === 'event' && !location.trim()) {
      return 'Location is required for events'
    }

    if (postType === 'poll') {
      const validOptions = pollOptions.filter((opt) => opt.optionText.trim())
      if (validOptions.length < 2) {
        return 'Poll must have at least 2 options'
      }
    }

    return null
  }

  const handleSubmit = async () => {
    const validationError = validateForm()
    if (validationError) {
      toast.error(validationError)
      return
    }

    setIsSubmitting(true)

    try {
      let uploadedPhoto: string | undefined
      let uploadedVideo: string | undefined

      // Upload files if they exist
      if (selectedPhoto) {
        const photoResult = await fileUploadMutation.mutateAsync(selectedPhoto)
        uploadedPhoto = photoResult.filename
      }

      if (selectedVideo) {
        const videoResult = await fileUploadMutation.mutateAsync(selectedVideo)
        uploadedVideo = videoResult.filename
      }

      // Build the post data based on type
      let postData: PostFormDto

      if (postType === 'event') {
        postData = {
          type: 'event',
          description: description.trim(),
          location: location.trim(),
          ...(uploadedPhoto && { uploadedPhoto }),
        }
      } else if (postType === 'news') {
        postData = {
          type: 'news',
          description: description.trim(),
          ...(uploadedPhoto && { uploadedPhoto }),
          ...(uploadedVideo && { uploadedVideo }),
        }
      } else {
        // poll
        postData = {
          type: 'poll',
          description: description.trim(),
          pollOptions: pollOptions
            .filter((opt) => opt.optionText.trim())
            .map((opt) => ({ optionText: opt.optionText.trim() })),
        }
      }

      await createPostMutation.mutateAsync(postData)

      toast.success('Post created successfully!')
      resetForm()
    } catch (error) {
      console.error('Error creating post:', error)
      toast.error('Failed to create post. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            {user?.avatar ? (
              <AvatarImage src={api.files.getFileUrl(user.avatar)} alt={user?.firstName} />
            ) : (
              <AvatarFallback>{user?.firstName?.charAt(0)}</AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1">
            <p className="font-medium text-sm">
              {user?.firstName} {user?.lastName}
            </p>
            <div className="flex space-x-1 mt-1">
              <Button
                variant={postType === 'news' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPostType('news')}
                className="h-7 px-2">
                <FileText className="h-3 w-3 mr-1" />
                News
              </Button>
              <Button
                variant={postType === 'event' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPostType('event')}
                className="h-7 px-2">
                <Calendar className="h-3 w-3 mr-1" />
                Event
              </Button>
              <Button
                variant={postType === 'poll' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPostType('poll')}
                className="h-7 px-2">
                <BarChart3 className="h-3 w-3 mr-1" />
                Poll
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Description */}
        <div>
          <textarea
            className="w-full border-none focus:ring-0 resize-none text-sm h-24 bg-gray-50 rounded-lg p-3 focus:outline-none"
            placeholder={
              postType === 'news'
                ? `What's happening, ${user?.firstName}?`
                : postType === 'event'
                  ? `What's the event about?`
                  : `Ask a question...`
            }
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Event-specific fields */}
        {postType === 'event' && (
          <div>
            <Label htmlFor="location" className="text-sm font-medium">
              Location
            </Label>
            <div className="relative mt-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Where is this event?"
                className="pl-10"
              />
            </div>
          </div>
        )}

        {/* Poll-specific fields */}
        {postType === 'poll' && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Poll Options</Label>
            {pollOptions.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Input
                  value={option.optionText}
                  onChange={(e) => updatePollOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="flex-1"
                />
                {pollOptions.length > 2 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removePollOption(index)}
                    className="h-8 w-8 text-red-500 hover:text-red-700">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {pollOptions.length < 10 && (
              <Button variant="ghost" size="sm" onClick={addPollOption} className="text-blue-600 hover:text-blue-700">
                <Plus className="h-4 w-4 mr-1" />
                Add Option
              </Button>
            )}
          </div>
        )}

        {/* File previews */}
        {photoPreview && (
          <div className="relative rounded-lg overflow-hidden h-60">
            <Image src={photoPreview} alt="Preview" fill className="object-cover" />
            <Button
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2 rounded-full h-6 w-6 p-0 z-10"
              onClick={removePhoto}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}

        {videoPreview && (
          <div className="relative rounded-lg overflow-hidden">
            <video src={videoPreview} controls className="max-h-60 w-full object-cover" />
            <Button
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2 rounded-full h-6 w-6 p-0"
              onClick={removeVideo}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex justify-between items-center pt-2 border-t">
          <div className="flex space-x-2">
            {(postType === 'news' || postType === 'event') && (
              <>
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                  <div className="flex items-center text-gray-500 hover:text-gray-700 text-sm gap-1 px-2 py-1 rounded hover:bg-gray-100">
                    <ImageIcon className="h-4 w-4" />
                    <span>Photo</span>
                  </div>
                </label>

                {postType === 'news' && (
                  <label className="cursor-pointer">
                    <input type="file" accept="video/*" className="hidden" onChange={handleVideoChange} />
                    <div className="flex items-center text-gray-500 hover:text-gray-700 text-sm gap-1 px-2 py-1 rounded hover:bg-gray-100">
                      <Video className="h-4 w-4" />
                      <span>Video</span>
                    </div>
                  </label>
                )}
              </>
            )}
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !description.trim() || (postType === 'event' && !location.trim())}
            className="bg-blue-600 hover:bg-blue-700 text-white">
            {isSubmitting ? 'Posting...' : 'Post'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default PostInput
