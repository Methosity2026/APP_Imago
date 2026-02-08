"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { Notification, NotificationType, ImagoNotification, ImagoNotificationDetails } from "@/data/notifications"
import { NotificationIcon, getNotificationColor } from "./notification-icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, CheckCheck, X, Filter, Eye, TrendingUp, BellOff, ArrowRight } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

/** Map Imago Notice_Code to our local NotificationType */
function mapNoticeCode(code: number): NotificationType {
  switch (code) {
    case 80: return "match"
    default: return "system"
  }
}

/** Turn an ISO date string into a relative time label */
function formatRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return "just now"
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    const diffWeeks = Math.floor(diffDays / 7)
    if (diffWeeks < 4) return `${diffWeeks}w ago`
    const diffMonths = Math.floor(diffDays / 30)
    return `${diffMonths}mo ago`
  } catch {
    return dateStr
  }
}

/** Get context-specific action label based on notification type */
function getActionLabel(type: NotificationType): string {
  switch (type) {
    case "match": return "View matches"
    case "message": return "Open chat"
    case "like": return "View profile"
    case "credit": return "View billing"
    default: return "View details"
  }
}

/** Transform Imago API notifications into our local Notification shape */
export function transformImagoNotifications(raw: ImagoNotification[]): Notification[] {
  return raw.map((n) => {
    let details: ImagoNotificationDetails | null = null
    if (typeof n.Details === "string" && n.Details.trim()) {
      try { details = JSON.parse(n.Details) } catch { /* ignore */ }
    } else if (typeof n.Details === "object") {
      details = n.Details
    }

    const btn = details?.BTN
    const actionUrl = btn?.Active && btn.Link ? btn.Link : undefined

    const type = mapNoticeCode(n.Notice_Code)
    const defaultUrl = type === "match" ? "/matches" : undefined

    return {
      id: String(n.ID_Notification),
      type,
      title: n.Raw_Text,
      description: "",
      timestamp: formatRelativeTime(n.NoticeDate),
      read: n.Status === 1,
      actionUrl: actionUrl ?? defaultUrl,
    }
  })
}

interface ProfileStats {
  totalViews: number
  totalViewsLabel: string
  weeklyViews: number
  weeklyViewsLabel: string
}

interface CardNotificationsProps {
  notifications: Notification[]
  profileStats?: ProfileStats
}

export function CardNotifications({ notifications: initialNotifications, profileStats }: CardNotificationsProps) {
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

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  const toggleFilter = (type: NotificationType) => {
    setFilters(filters.includes(type) ? filters.filter((t) => t !== type) : [...filters, type])
  }

  const filteredNotifications =
    filters.length > 0 ? notifications.filter((n) => filters.includes(n.type)) : notifications

  const recentNotifications = filteredNotifications.filter((n) => !n.read)
  const olderNotifications = filteredNotifications.filter((n) => n.read)
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-5">
      {/* Profile Stats Header */}
      {profileStats && (
        <motion.div
          className="grid grid-cols-2 gap-3"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="rounded-xl bg-gradient-to-br from-[#6C5CE7] to-[#8B7CF7] p-4 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white/20 p-2">
                <Eye className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{profileStats.totalViews}</p>
                <p className="text-xs text-white/70">{profileStats.totalViewsLabel}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#6C5CE7] to-[#8B7CF7] p-4 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white/20 p-2">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{profileStats.weeklyViews}</p>
                <p className="text-xs text-white/70">{profileStats.weeklyViewsLabel}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Notifications Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-lg text-foreground">Notifications</h2>
          {unreadCount > 0 && (
            <Badge className="bg-[#6C5CE7] hover:bg-[#5A4BD5] text-white text-xs px-2 py-0.5">
              {unreadCount}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg text-xs text-muted-foreground hover:text-[#6C5CE7]"
              onClick={markAllAsRead}
            >
              <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
              Read all
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="rounded-lg">
                <Filter className="mr-2 h-4 w-4" />
                Filter
                {filters.length > 0 && (
                  <Badge className="ml-2 bg-[#6C5CE7] text-white text-xs">{filters.length}</Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilters([])}>Clear filters</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={filters.includes("match")} onCheckedChange={() => toggleFilter("match")}>
                Matches
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={filters.includes("credit")} onCheckedChange={() => toggleFilter("credit")}>
                Credits
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={filters.includes("message")} onCheckedChange={() => toggleFilter("message")}>
                Messages
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={filters.includes("like")} onCheckedChange={() => toggleFilter("like")}>
                Likes
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={filters.includes("system")} onCheckedChange={() => toggleFilter("system")}>
                System
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* New Notifications */}
      {recentNotifications.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">New</h3>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {recentNotifications.map((notification, i) => (
                <motion.div
                  key={notification.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <NotificationCard
                    notification={notification}
                    onMarkAsRead={markAsRead}
                    onDelete={deleteNotification}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Earlier Notifications */}
      {olderNotifications.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Earlier</h3>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {olderNotifications.map((notification, i) => (
                <motion.div
                  key={notification.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <NotificationCard
                    notification={notification}
                    onMarkAsRead={markAsRead}
                    onDelete={deleteNotification}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredNotifications.length === 0 && (
        <motion.div
          className="py-12 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <BellOff className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-medium text-foreground mb-1">No notifications</h3>
          <p className="text-sm text-muted-foreground">You're all caught up!</p>
        </motion.div>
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

  return (
    <div className={`relative rounded-xl border p-4 transition-colors ${
      notification.read
        ? "border-border/50 bg-card/50"
        : "border-[#6C5CE7]/30 bg-[#6C5CE7]/5"
    }`}>
      {/* Unread indicator dot */}
      {!notification.read && (
        <div className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-[#6C5CE7] shadow-sm shadow-[#6C5CE7]/50" />
      )}

      <div className="flex gap-3">
        <div className="flex-shrink-0">
          {notification.image ? (
            <img src="https://avatar.iran.liara.run/public" alt="" className="h-10 w-10 rounded-full" />
          ) : (
            <div className={`rounded-full p-2.5 ${iconColorClass}`}>
              <NotificationIcon type={notification.type} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pr-4">
          {notification.actionUrl ? (
            <a href={notification.actionUrl} className="group">
              <p className={`text-sm leading-snug ${
                notification.read
                  ? "font-normal text-muted-foreground group-hover:text-foreground"
                  : "font-medium text-foreground"
              } transition-colors`}>
                {notification.title}
              </p>
            </a>
          ) : (
            <p className={`text-sm leading-snug ${
              notification.read
                ? "font-normal text-muted-foreground"
                : "font-medium text-foreground"
            }`}>
              {notification.title}
            </p>
          )}
          {notification.description && (
            <p className="mt-1 text-sm text-muted-foreground">{notification.description}</p>
          )}
          <span className="mt-1.5 block text-xs text-muted-foreground">{notification.timestamp}</span>

          {notification.actionUrl && (
            <a
              href={notification.actionUrl}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#6C5CE7]/30 px-3 py-1 text-xs font-medium text-[#8B7CF7] transition-colors hover:bg-[#6C5CE7] hover:text-white hover:border-[#6C5CE7]"
            >
              {getActionLabel(notification.type)}
              <ArrowRight className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      <div className="mt-3 flex justify-end gap-1">
        {!notification.read && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-lg text-xs text-muted-foreground hover:text-[#6C5CE7]"
            onClick={() => onMarkAsRead(notification.id)}
          >
            <Check className="mr-1.5 h-3.5 w-3.5" />
            Read
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 rounded-lg text-xs text-muted-foreground hover:text-red-400"
          onClick={() => onDelete(notification.id)}
        >
          <X className="mr-1.5 h-3.5 w-3.5" />
          Dismiss
        </Button>
      </div>
    </div>
  )
}
