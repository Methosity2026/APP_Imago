"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save } from "lucide-react"

export default function PreferencesSection() {
  const [preferences, setPreferences] = useState({
    darkMode: false,
    autoPlay: true,
    showOnlineStatus: true,
    allowFriendRequests: true,
    allowMessages: true,
  })

  const [language, setLanguage] = useState("en")
  const [timezone, setTimezone] = useState("UTC")

  const togglePreference = (preference) => {
    setPreferences({
      ...preferences,
      [preference]: !preferences[preference],
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Preferences</h2>
        <p className="text-muted-foreground">Manage your inscription preferences and settings</p>
      </div>

      <Separator />

      {/* Display Preferences */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Display Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="dark-mode">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Enable dark mode for the application</p>
            </div>
            <Switch
              id="dark-mode"
              checked={preferences.darkMode}
              onCheckedChange={() => togglePreference("darkMode")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auto-play">Auto-play Media</Label>
              <p className="text-sm text-muted-foreground">Automatically play videos and audio</p>
            </div>
            <Switch
              id="auto-play"
              checked={preferences.autoPlay}
              onCheckedChange={() => togglePreference("autoPlay")}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Privacy Preferences */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Privacy Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="online-status">Show Online Status</Label>
              <p className="text-sm text-muted-foreground">Allow others to see when you're online</p>
            </div>
            <Switch
              id="online-status"
              checked={preferences.showOnlineStatus}
              onCheckedChange={() => togglePreference("showOnlineStatus")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="friend-requests">Allow Friend Requests</Label>
              <p className="text-sm text-muted-foreground">Allow others to send you friend requests</p>
            </div>
            <Switch
              id="friend-requests"
              checked={preferences.allowFriendRequests}
              onCheckedChange={() => togglePreference("allowFriendRequests")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="allow-messages">Allow Direct Messages</Label>
              <p className="text-sm text-muted-foreground">Allow others to send you direct messages</p>
            </div>
            <Switch
              id="allow-messages"
              checked={preferences.allowMessages}
              onCheckedChange={() => togglePreference("allowMessages")}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Regional Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Regional Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="language">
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
            <Label htmlFor="timezone">Timezone</Label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger id="timezone">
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

      <div className="flex justify-end">
        <Button className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          Save Preferences
        </Button>
      </div>
    </div>
  )
}
