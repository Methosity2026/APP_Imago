"use client"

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

  const toggleNotificationMethod = (method) => {
    setNotificationMethods({
      ...notificationMethods,
      [method]: !notificationMethods[method],
    })
  }

  const toggleNotificationType = (type) => {
    setNotificationTypes({
      ...notificationTypes,
      [type]: !notificationTypes[type],
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
        <p className="text-muted-foreground">Manage how and when you receive notifications</p>
      </div>

      <Separator />

      {/* Notification Methods */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Notification Methods</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email-notifications">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive notifications via email</p>
            </div>
            <Switch
              id="email-notifications"
              checked={notificationMethods.email}
              onCheckedChange={() => toggleNotificationMethod("email")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="push-notifications">Push Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive notifications on your device</p>
            </div>
            <Switch
              id="push-notifications"
              checked={notificationMethods.push}
              onCheckedChange={() => toggleNotificationMethod("push")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="sms-notifications">SMS Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive notifications via text message</p>
            </div>
            <Switch
              id="sms-notifications"
              checked={notificationMethods.sms}
              onCheckedChange={() => toggleNotificationMethod("sms")}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Preferred Method */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Preferred Notification Method</h3>
        <RadioGroup value={preferredMethod} onValueChange={setPreferredMethod}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="email" id="r1" />
            <Label htmlFor="r1">Email</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="push" id="r2" />
            <Label htmlFor="r2">Push Notification</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="sms" id="r3" />
            <Label htmlFor="r3">SMS</Label>
          </div>
        </RadioGroup>
      </div>

      <Separator />

      {/* Notification Types */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Notification Types</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="new-messages">New Messages</Label>
            <Switch
              id="new-messages"
              checked={notificationTypes.newMessages}
              onCheckedChange={() => toggleNotificationType("newMessages")}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="event-reminders">Event Reminders</Label>
            <Switch
              id="event-reminders"
              checked={notificationTypes.eventReminders}
              onCheckedChange={() => toggleNotificationType("eventReminders")}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="friend-requests">Friend Requests</Label>
            <Switch
              id="friend-requests"
              checked={notificationTypes.friendRequests}
              onCheckedChange={() => toggleNotificationType("friendRequests")}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="system-updates">System Updates</Label>
            <Switch
              id="system-updates"
              checked={notificationTypes.systemUpdates}
              onCheckedChange={() => toggleNotificationType("systemUpdates")}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="marketing">Marketing & Promotions</Label>
            <Switch
              id="marketing"
              checked={notificationTypes.marketing}
              onCheckedChange={() => toggleNotificationType("marketing")}
            />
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
