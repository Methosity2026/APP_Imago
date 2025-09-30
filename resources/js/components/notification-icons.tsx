import { Heart, MessageCircle, Bell, CreditCard, Users } from "lucide-react"
import type { NotificationType } from "@/data/notifications"

interface NotificationIconProps {
  type: NotificationType
  className?: string
}

export function NotificationIcon({ type, className = "h-5 w-5" }: NotificationIconProps) {
  switch (type) {
    case "match":
      return <Users className={className} />
    case "credit":
      return <CreditCard className={className} />
    case "message":
      return <MessageCircle className={className} />
    case "like":
      return <Heart className={className} />
    case "system":
    default:
      return <Bell className={className} />
  }
}

export function getNotificationColor(type: NotificationType): string {
  switch (type) {
    case "match":
      return "text-emerald-500 bg-emerald-100"
    case "credit":
      return "text-violet-500 bg-violet-100"
    case "message":
      return "text-sky-500 bg-sky-100"
    case "like":
      return "text-rose-500 bg-rose-100"
    case "system":
    default:
      return "text-amber-500 bg-amber-100"
  }
}
