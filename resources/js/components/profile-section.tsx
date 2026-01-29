import { useState, useEffect } from "react"
import type React from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Camera, Upload, Save, Trash2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

// Type for photo from MemberMedia API
interface MemberPhoto {
  IDMedia: number
  Caption: string
  MediaLink: string
  Media_Link?: string // API sometimes returns both
  StatusCode: number // 0=Unvetted, 1=Validated, 9=Rejected
}

interface ProfileSectionProps {
  initialPhotos?: MemberPhoto[]
}

export default function ProfileSection({ initialPhotos = [] }: ProfileSectionProps) {
  const [bio, setBio] = useState(
    "I love hiking, swimming, and playing basketball on weekends. Always looking for new outdoor adventures!",
  )
  const [profilePicture, setProfilePicture] = useState(
    "/placeholder.svg?height=200&width=200"
  )
  const [photoAlbum, setPhotoAlbum] = useState<
    { key: string; src: string; caption?: string; status?: number; id?: number }[]
  >([])

  // Initialize photos from server-side props (no loading spinner needed)
  useEffect(() => {
    if (initialPhotos && initialPhotos.length > 0) {
      const photos = initialPhotos.map((photo: MemberPhoto) => ({
        key: `photo-${photo.IDMedia}`,
        id: photo.IDMedia,
        src: photo.MediaLink || photo.Media_Link || "",
        caption: photo.Caption,
        status: photo.StatusCode,
      }))

      setPhotoAlbum(photos)

      // Set first photo as profile picture if available
      if (photos.length > 0 && photos[0].src) {
        setProfilePicture(photos[0].src)
      }
    }
  }, [initialPhotos])
  const maxPhotos = 5
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const allActivities = [
    "Hiking",
    "Swimming",
    "Basketball",
    "Cycling",
    "Yoga",
    "Running",
  ]
  const [activities, setActivities] = useState<string[]>(["Hiking", "Basketball"])

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.size <= 1024 * 1024) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result
        if (typeof result === "string") {
          setProfilePicture(result)
        }
      }
      reader.readAsDataURL(file)
    } else {
      alert("File size must be less than 1MB")
    }
  }

  const handlePhotoUploadAt = (slotIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (photoAlbum.length >= maxPhotos && !photoAlbum[slotIndex]) {
      alert("Maximum 5 photos allowed. Please remove a photo before adding a new one.")
      return
    }

    if (file.size <= 1024 * 1024) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result
        if (typeof result === "string") {
          setPhotoAlbum((prev) => {
            const next = [...prev]
            if (next[slotIndex]) {
              next[slotIndex] = { key: next[slotIndex].key, src: result }
            } else {
              next[slotIndex] = { key: `${Date.now()}-${Math.random()}`, src: result }
            }
            return next.slice(0, maxPhotos)
          })
        }
      }
      reader.readAsDataURL(file)
    } else {
      alert("File size must be less than 1MB")
    }
  }

  const removePhotoAt = (slotIndex: number) => {
    setPhotoAlbum((prev) => prev.filter((_, i) => i !== slotIndex))
  }

  const toggleActivity = (activity: string) => {
    setActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((a) => a !== activity)
        : [...prev, activity]
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Profile</h2>
        <p className="text-sm sm:text-base text-muted-foreground">Manage your profile information and preferences</p>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Profile Picture */}
      <div className="space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Profile Picture</h3>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Avatar className="h-20 w-20 sm:h-24 sm:w-24">
            <AvatarImage src={profilePicture || "/placeholder.svg"} alt="Profile" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div className="text-center sm:text-left">
            <Label htmlFor="profile-picture" className="cursor-pointer">
              <div className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 sm:h-10 px-4 py-2 rounded-md text-sm font-medium min-h-[44px]">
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

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Bio */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Bio</h3>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell us about yourself..."
          className="min-h-[80px] sm:min-h-[100px] text-sm sm:text-base"
        />
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Photo Album */}
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold">Photo Album</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Showcase your best moments</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {Array.from({ length: maxPhotos }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    i < photoAlbum.length
                      ? "bg-gradient-to-r from-pink-500 to-violet-500"
                      : "bg-muted"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground ml-2">
              {Math.min(photoAlbum.length, maxPhotos)}/{maxPhotos}
            </span>
          </div>
        </div>

        {/* Photo grid - photos are pre-loaded from server */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: maxPhotos }).map((_, slotIndex) => {
            const item = photoAlbum[slotIndex]
            if (item) {
              return (
                <div
                  key={item.key}
                  className="relative group rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-all duration-300 aspect-[4/5]"
                >
                  <img
                    src={item.src}
                    alt={item.caption || `Album photo ${slotIndex + 1}`}
                    className="h-full w-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-105"
                    onClick={() => {
                      setLightboxIndex(slotIndex)
                      setLightboxOpen(true)
                    }}
                  />
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                  {/* Photo number badge */}
                  <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-2 py-1 rounded-full">
                    {slotIndex + 1}
                  </div>

                  {/* Remove photo button - visible on hover */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      removePhotoAt(slotIndex)
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-red-500/90 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-400 min-h-[32px] min-w-[32px] flex items-center justify-center z-10"
                    aria-label={`Remove photo ${slotIndex + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  {/* Status badge - show if photo is pending review (positioned below remove button) */}
                  {item.status === 0 && (
                    <div className="absolute top-12 right-2 bg-amber-500/90 text-white text-xs font-medium px-2 py-1 rounded-full">
                      Pending
                    </div>
                  )}
                  {item.status === 9 && (
                    <div className="absolute top-12 right-2 bg-red-500/90 text-white text-xs font-medium px-2 py-1 rounded-full">
                      Rejected
                    </div>
                  )}

                  {/* Caption on hover */}
                  {item.caption && (
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white/90 dark:bg-black/70 backdrop-blur-sm text-foreground text-xs font-medium px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 max-w-[90%] truncate">
                      {item.caption}
                    </div>
                  )}
                </div>
              )
            }
            return (
              <Label
                key={`slot-${slotIndex}`}
                htmlFor={`album-photo-${slotIndex}`}
                className="cursor-pointer group"
              >
                <div className="relative rounded-xl border-2 border-dashed border-muted-foreground/25 hover:border-pink-500/50 bg-muted/30 hover:bg-gradient-to-br hover:from-pink-500/5 hover:to-violet-500/5 transition-all duration-300 overflow-hidden aspect-[4/5]">
                  <div className="flex flex-col items-center justify-center h-full">
                    {/* Upload icon */}
                    <div className="relative mb-3">
                      <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
                      <div className="relative bg-muted group-hover:bg-gradient-to-r group-hover:from-pink-500 group-hover:to-violet-500 p-3 rounded-full transition-all duration-300">
                        <Upload className="h-6 w-6 text-muted-foreground group-hover:text-white transition-colors duration-300" />
                      </div>
                    </div>

                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                      Add Photo
                    </span>
                    <span className="text-xs text-muted-foreground/70 mt-1">
                      JPG, PNG
                    </span>

                    {/* Slot number */}
                    <div className="absolute top-2 left-2 bg-muted text-muted-foreground text-xs font-medium px-2 py-1 rounded-full">
                      {slotIndex + 1}
                    </div>
                  </div>
                </div>
                <input
                  id={`album-photo-${slotIndex}`}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoUploadAt(slotIndex, e)}
                />
              </Label>
            )
          })}
        </div>

        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-4xl p-0 border-0 bg-transparent">
            {photoAlbum[lightboxIndex] && (
              <div className="relative">
                <img
                  src={photoAlbum[lightboxIndex].src}
                  alt="Lightbox view"
                  className="w-full h-auto object-contain rounded-xl shadow-2xl"
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full">
                  Photo {lightboxIndex + 1} of {photoAlbum.length}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Activities & Sports */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Activities & Sports Preferences</h3>
        <div className="flex flex-wrap gap-2">
          {allActivities.map((label) => {
            const selected = activities.includes(label)
            return (
              <Badge
                key={label}
                variant={selected ? "default" : "outline"}
                onClick={() => toggleActivity(label)}
                aria-pressed={selected}
                className="cursor-pointer select-none text-sm px-4 py-2 min-h-[44px] flex items-center"
              >
                {label}
              </Badge>
            )
          })}
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end pt-2">
        <Button className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[44px]">
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>
    </div>
  )
}
