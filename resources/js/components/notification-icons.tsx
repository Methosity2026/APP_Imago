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
      return "text-[#8B7CF7] bg-[#6C5CE7]/15"
    case "credit":
      return "text-violet-400 bg-violet-500/15"
    case "message":
      return "text-sky-400 bg-sky-500/15"
    case "like":
      return "text-rose-400 bg-rose-500/15"
    case "system":
    default:
      return "text-amber-400 bg-amber-500/15"
  }
}
