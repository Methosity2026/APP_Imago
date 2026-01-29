import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Loader2, CheckCircle2 } from "lucide-react"
import { useAppearance } from "@/hooks/use-appearance"

// Helper to get cookie value
const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

export default function PreferencesSection() {
  const { appearance, updateAppearance } = useAppearance()

  const [preferences, setPreferences] = useState({
    darkMode: appearance === "dark",
    autoPlay: true,
    showOnlineStatus: true,
    allowFriendRequests: true,
    allowMessages: true,
  })

  const [language, setLanguage] = useState("en")
  const [timezone, setTimezone] = useState("UTC")
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Load preferences from cookie on mount
  useEffect(() => {
    const displayModeCookie = getCookie('adisplaymode')
    if (displayModeCookie) {
      // DisplayMode: 1 = Light, 2 = Dark
      const isDark = displayModeCookie === '2'
      setPreferences((prev) => ({
        ...prev,
        darkMode: isDark,
      }))
      // Sync with appearance hook
      updateAppearance(isDark ? 'dark' : 'light')
    }
  }, [])

  // Keep the switch in sync if the theme changes elsewhere
  useEffect(() => {
    setPreferences((prev) => ({
      ...prev,
      darkMode: appearance === "dark",
    }))
  }, [appearance])

  const togglePreference = (preference: keyof typeof preferences) => {
    const newValue = !preferences[preference]
    setPreferences({
      ...preferences,
      [preference]: newValue,
    })

    // Specifically handle the dark mode theme toggle
    if (preference === "darkMode") {
      updateAppearance(newValue ? "dark" : "light")
    }

    // Clear any previous save status
    setSaveSuccess(false)
    setSaveError(null)
  }

  const handleSavePreferences = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    setSaveError(null)

    try {
      // DisplayMode: 1 = Light, 2 = Dark
      const displayMode = preferences.darkMode ? 2 : 1

      const response = await fetch('/api/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          DisplayMode: displayMode,
          // Future: add other preferences as Imago API supports them
          // AutoPlay: preferences.autoPlay,
          // ShowOnlineStatus: preferences.showOnlineStatus,
          // AllowFriendRequests: preferences.allowFriendRequests,
          // AllowMessages: preferences.allowMessages,
          // Language: language,
          // Timezone: timezone,
        }),
      })

      const data = await response.json()

      if (response.ok && !data.error) {
        setSaveSuccess(true)
        // Auto-hide success message after 3 seconds
        setTimeout(() => setSaveSuccess(false), 3000)
      } else {
        setSaveError(data.error || 'Failed to save preferences')
      }
    } catch (error) {
      console.error('Error saving preferences:', error)
      setSaveError('Network error. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Preferences</h2>
        <p className="text-sm sm:text-base text-muted-foreground">Manage your application preferences and settings</p>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Display Preferences */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Display Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="dark-mode" className="text-sm sm:text-base">
                Dark Mode
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Enable dark mode for the application</p>
            </div>
            <Switch
              id="dark-mode"
              checked={preferences.darkMode}
              onCheckedChange={() => togglePreference("darkMode")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="auto-play" className="text-sm sm:text-base">
                Auto-play Media
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Automatically play videos and audio</p>
            </div>
            <Switch
              id="auto-play"
              checked={preferences.autoPlay}
              onCheckedChange={() => togglePreference("autoPlay")}
            />
          </div>
        </div>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Privacy Preferences */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Privacy Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="online-status" className="text-sm sm:text-base">
                Show Online Status
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Allow others to see when you're online</p>
            </div>
            <Switch
              id="online-status"
              checked={preferences.showOnlineStatus}
              onCheckedChange={() => togglePreference("showOnlineStatus")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="friend-requests" className="text-sm sm:text-base">
                Allow Friend Requests
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Allow others to send you friend requests</p>
            </div>
            <Switch
              id="friend-requests"
              checked={preferences.allowFriendRequests}
              onCheckedChange={() => togglePreference("allowFriendRequests")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="allow-messages" className="text-sm sm:text-base">
                Allow Direct Messages
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Allow others to send you direct messages</p>
            </div>
            <Switch
              id="allow-messages"
              checked={preferences.allowMessages}
              onCheckedChange={() => togglePreference("allowMessages")}
            />
          </div>
        </div>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Regional Settings */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Regional Settings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="language" className="text-sm sm:text-base">
              Language
            </Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="language" className="min-h-[44px]">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="it">Italian</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone" className="text-sm sm:text-base">
              Timezone
            </Label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger id="timezone" className="min-h-[44px]">
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UTC">UTC</SelectItem>
                <SelectItem value="EST">Eastern Time (EST)</SelectItem>
                <SelectItem value="CST">Central Time (CST)</SelectItem>
                <SelectItem value="MST">Mountain Time (MST)</SelectItem>
                <SelectItem value="PST">Pacific Time (PST)</SelectItem>
                <SelectItem value="CET">Central European Time (CET)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Save button with status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        {/* Status messages */}
        <div className="flex-1">
          {saveSuccess && (
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4" />
              Preferences saved successfully!
            </div>
          )}
          {saveError && (
            <div className="text-sm text-red-600 dark:text-red-400">
              {saveError}
            </div>
          )}
        </div>

        <Button
          onClick={handleSavePreferences}
          disabled={isSaving}
          className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[44px]"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Preferences
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
