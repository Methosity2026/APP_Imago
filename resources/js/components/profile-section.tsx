"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Camera, X, Upload, Save } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function ProfileSection() {
  const [bio, setBio] = useState(
    "I love hiking, swimming, and playing basketball on weekends. Always looking for new outdoor adventures!",
  )
  const [profilePicture, setProfilePicture] = useState("/placeholder.svg?height=200&width=200")
  const [photoAlbum, setPhotoAlbum] = useState([
    "/placeholder.svg?height=400&width=600",
    "/placeholder.svg?height=400&width=600",
    "/placeholder.svg?height=400&width=600",
  ])
  const [activities, setActivities] = useState({
    hiking: true,
    swimming: true,
    basketball: true,
    cycling: false,
    yoga: false,
    running: false,
  })

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0]
    if (file && file.size <= 1024 * 1024) {
      // 1MB max
      const reader = new FileReader()
      reader.onload = (event) => {
        setProfilePicture(event.target.result)
      }
      reader.readAsDataURL(file)
    } else {
      alert("File size must be less than 1MB")
    }
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (photoAlbum.length >= 5) {
      alert("Maximum 5 photos allowed. Please remove a photo before adding a new one.")
      return
    }

    if (file && file.size <= 1024 * 1024) {
      // 1MB max
      const reader = new FileReader()
      reader.onload = (event) => {
        setPhotoAlbum([...photoAlbum, event.target.result])
      }
      reader.readAsDataURL(file)
    } else {
      alert("File size must be less than 1MB")
    }
  }

  const removePhoto = (index) => {
    setPhotoAlbum(photoAlbum.filter((_, i) => i !== index))
  }

  const toggleActivity = (activity) => {
    setActivities({
      ...activities,
      [activity]: !activities[activity],
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profile</h2>
        <p className="text-muted-foreground">Manage your profile information and preferences</p>
      </div>

      <Separator />

      {/* Profile Picture */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Profile Picture</h3>
        <div className="flex items-center gap-4">
          <Avatar className="h-24 w-24">
            <AvatarImage src={profilePicture || "/placeholder.svg"} alt="Profile" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div>
            <Label htmlFor="profile-picture" className="cursor-pointer">
              <div className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md text-sm font-medium">
                <Camera className="h-4 w-4" />
                <span>Change Picture</span>
              </div>
              <input
                id="profile-picture"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleProfilePictureChange}
              />
            </Label>
            <p className="text-xs text-muted-foreground mt-2">Maximum file size: 1MB</p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Bio */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Bio</h3>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell us about yourself..."
          className="min-h-[100px]"
        />
      </div>

      <Separator />

      {/* Photo Album */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Photo Album</h3>
          <p className="text-sm text-muted-foreground">{photoAlbum.length}/5 photos</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {photoAlbum.map((photo, index) => (
            <div key={index} className="relative group">
              <img
                src={photo || "/placeholder.svg"}
                alt={`Album photo ${index + 1}`}
                className="h-40 w-full object-cover rounded-md"
              />
              <button
                onClick={() => removePhoto(index)}
                className="absolute top-2 right-2 bg-black/70 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}

          {photoAlbum.length < 5 && (
            <Label
              htmlFor="album-photo"
              className="cursor-pointer h-40 border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center text-gray-500 hover:border-gray-400 transition-colors"
            >
              <Upload className="h-8 w-8 mb-2" />
              <span>Add Photo</span>
              <span className="text-xs mt-1">Max 1MB</span>
              <input id="album-photo" type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </Label>
          )}
        </div>
      </div>

      <Separator />

      {/* Activities & Sports */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Activities & Sports Preferences</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Object.entries(activities).map(([activity, isActive]) => (
            <button
              key={activity}
              onClick={() => toggleActivity(activity)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {activity.charAt(0).toUpperCase() + activity.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>
    </div>
  )
}
