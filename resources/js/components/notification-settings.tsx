import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Save } from "lucide-react"

export default function NotificationSettings() {
  const [notificationMethods, setNotificationMethods] = useState({
    email: true,
    push: true,
    sms: false,
  })

  const [notificationTypes, setNotificationTypes] = useState({
    newMessages: true,
    eventReminders: true,
    friendRequests: true,
    systemUpdates: false,
    marketing: false,
  })

  const [preferredMethod, setPreferredMethod] = useState("email")

  const toggleNotificationMethod = (method: string) => {
    setNotificationMethods({
      ...notificationMethods,
      [method]: !notificationMethods[method as keyof typeof notificationMethods],
    })
  }

  const toggleNotificationType = (type: string) => {
    setNotificationTypes({
      ...notificationTypes,
      [type]: !notificationTypes[type as keyof typeof notificationTypes],
    })
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Notifications</h2>
        <p className="text-sm sm:text-base text-muted-foreground">Manage how and when you receive notifications</p>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Notification Methods */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Notification Methods</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="email-notifications" className="text-sm sm:text-base">Email Notifications</Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Receive notifications via email</p>
            </div>
            <Switch
              id="email-notifications"
              checked={notificationMethods.email}
              onCheckedChange={() => toggleNotificationMethod("email")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="push-notifications" className="text-sm sm:text-base">Push Notifications</Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Receive notifications on your device</p>
            </div>
            <Switch
              id="push-notifications"
              checked={notificationMethods.push}
              onCheckedChange={() => toggleNotificationMethod("push")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label htmlFor="sms-notifications" className="text-sm sm:text-base">SMS Notifications</Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Receive notifications via text message</p>
            </div>
            <Switch
              id="sms-notifications"
              checked={notificationMethods.sms}
              onCheckedChange={() => toggleNotificationMethod("sms")}
            />
          </div>
        </div>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Preferred Method */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Preferred Notification Method</h3>
        <RadioGroup value={preferredMethod} onValueChange={setPreferredMethod} className="space-y-3">
          <div className="flex items-center space-x-3 py-1">
            <RadioGroupItem value="email" id="r1" className="h-5 w-5" />
            <Label htmlFor="r1" className="text-sm sm:text-base">Email</Label>
          </div>
          <div className="flex items-center space-x-3 py-1">
            <RadioGroupItem value="push" id="r2" className="h-5 w-5" />
            <Label htmlFor="r2" className="text-sm sm:text-base">Push Notification</Label>
          </div>
          <div className="flex items-center space-x-3 py-1">
            <RadioGroupItem value="sms" id="r3" className="h-5 w-5" />
            <Label htmlFor="r3" className="text-sm sm:text-base">SMS</Label>
          </div>
        </RadioGroup>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Notification Types */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Notification Types</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 py-1">
            <Label htmlFor="new-messages" className="text-sm sm:text-base">New Messages</Label>
            <Switch
              id="new-messages"
              checked={notificationTypes.newMessages}
              onCheckedChange={() => toggleNotificationType("newMessages")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <Label htmlFor="event-reminders" className="text-sm sm:text-base">Event Reminders</Label>
            <Switch
              id="event-reminders"
              checked={notificationTypes.eventReminders}
              onCheckedChange={() => toggleNotificationType("eventReminders")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <Label htmlFor="friend-requests" className="text-sm sm:text-base">Friend Requests</Label>
            <Switch
              id="friend-requests"
              checked={notificationTypes.friendRequests}
              onCheckedChange={() => toggleNotificationType("friendRequests")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <Label htmlFor="system-updates" className="text-sm sm:text-base">System Updates</Label>
            <Switch
              id="system-updates"
              checked={notificationTypes.systemUpdates}
              onCheckedChange={() => toggleNotificationType("systemUpdates")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <Label htmlFor="marketing" className="text-sm sm:text-base">Marketing & Promotions</Label>
            <Switch
              id="marketing"
              checked={notificationTypes.marketing}
              onCheckedChange={() => toggleNotificationType("marketing")}
            />
          </div>
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end pt-2">
        <Button className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[44px]">
          <Save className="h-4 w-4" />
          Save Preferences
        </Button>
      </div>
    </div>
  )
}
