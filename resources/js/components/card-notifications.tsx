"use client"

import { useState } from "react"
import type { Notification, NotificationType } from "@/data/notifications"
import { NotificationIcon, getNotificationColor } from "./notification-icons"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, X, Filter } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

interface CardNotificationsProps {
  notifications: Notification[]
}

export function CardNotifications({ notifications: initialNotifications }: CardNotificationsProps) {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [filters, setFilters] = useState<NotificationType[]>([])

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)),
    )
  }

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((notification) => notification.id !== id))
  }

  const toggleFilter = (type: NotificationType) => {
    setFilters(filters.includes(type) ? filters.filter((t) => t !== type) : [...filters, type])
  }

  const filteredNotifications =
    filters.length > 0 ? notifications.filter((n) => filters.includes(n.type)) : notifications

  const recentNotifications = filteredNotifications.filter((n) => !n.read)
  const olderNotifications = filteredNotifications.filter((n) => n.read)

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Notifications</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filter
              {filters.length > 0 && <Badge className="ml-2 bg-primary">{filters.length}</Badge>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setFilters([])}>Clear filters</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={filters.includes("match")} onCheckedChange={() => toggleFilter("match")}>
              Matches
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.includes("credit")}
              onCheckedChange={() => toggleFilter("credit")}
            >
              Credits
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.includes("message")}
              onCheckedChange={() => toggleFilter("message")}
            >
              Messages
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={filters.includes("like")} onCheckedChange={() => toggleFilter("like")}>
              Likes
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.includes("system")}
              onCheckedChange={() => toggleFilter("system")}
            >
              System
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {recentNotifications.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">New</h3>
          <div className="space-y-3">
            {recentNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onMarkAsRead={markAsRead}
                onDelete={deleteNotification}
              />
            ))}
          </div>
        </div>
      )}

      {olderNotifications.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Earlier</h3>
          <div className="space-y-3">
            {olderNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onMarkAsRead={markAsRead}
                onDelete={deleteNotification}
              />
            ))}
          </div>
        </div>
      )}

      {filteredNotifications.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          <p>No notifications to display</p>
        </div>
      )}
    </div>
  )
}

interface NotificationCardProps {
  notification: Notification
  onMarkAsRead: (id: string) => void
  onDelete: (id: string) => void
}

function NotificationCard({ notification, onMarkAsRead, onDelete }: NotificationCardProps) {
  const iconColorClass = getNotificationColor(notification.type)
  const [iconColor, bgColor] = iconColorClass.split(" ")

  return (
      <Card className={`overflow-hidden ${notification.read ? 'opacity-80' : 'shadow-md'}`}>
          <div className={`h-1 ${bgColor}`} />
          <CardContent className="p-4">
              <div className="flex gap-3">
                  <div className="flex-shrink-0">
                      {notification.image ? (
                          <img src={`https://avatar.iran.liara.run/public`} alt="" className="h-10 w-10 rounded-full" />
                      ) : (
                          <div className={`rounded-full p-2 ${iconColorClass}`}>
                              <NotificationIcon type={notification.type} />
                          </div>
                      )}
                  </div>

                  <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between">
                          <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                          <span className="text-xs text-gray-500">{notification.timestamp}</span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{notification.description}</p>

                      {notification.actionUrl && (
                          <a href={notification.actionUrl} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
                              View details
                          </a>
                      )}
                  </div>
              </div>

              <div className="mt-3 flex justify-end gap-2">
                  {!notification.read && (
                      <Button variant="ghost" size="sm" onClick={() => onMarkAsRead(notification.id)}>
                          <Check className="mr-2 h-4 w-4" />
                          Mark as read
                      </Button>
                  )}
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => onDelete(notification.id)}>
                      <X className="mr-2 h-4 w-4" />
                      Dismiss
                  </Button>
              </div>
          </CardContent>
      </Card>
  );
}
