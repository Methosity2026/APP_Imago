export type NotificationType = "match" | "credit" | "message" | "system" | "like"

export interface Notification {
  id: string
  type: NotificationType
  title: string
  description: string
  timestamp: string
  read: boolean
  image?: string
  actionUrl?: string
}

// Imago API types for MemberNotifications response

export interface ImagoNotificationDetails {
  TXT?: { NotificationText?: string }
  BTN?: {
    Active: boolean
    BGColor: string
    TxtColor: string
    Caption: string
    Link: string
  }
}

export interface ImagoNotification {
  ID_Notification: number
  NoticeDate: string
  Status: number // 0=Unread, 1=Read, 2=ToDelete
  Notice_Code: number // 80=new matches
  Read_Date: string
  Raw_Text: string
  Details: string | ImagoNotificationDetails // JSON string from API, parsed object after transform
}

export interface ImagoNotificationsResponse {
  ProfileViews: { Label: string; NbR: number }
  SevenDayViews: { Label: string; NbR: number }
  CardCount: number
  Notification: ImagoNotification[]
}

export const notificationsData: Notification[] = [
  {
    id: "1",
    type: "match",
    title: "New Match!",
    description: "You matched with Sarah Johnson. Say hello!",
    timestamp: "2 minutes ago",
    read: false,
    image: "/placeholder.svg?height=40&width=40",
    actionUrl: "/chat/sarah",
  },
  {
    id: "2",
    type: "credit",
    title: "Credits Applied",
    description: "$100 credits have been added to your account.",
    timestamp: "1 hour ago",
    read: false,
    actionUrl: "/billing",
  },
  {
    id: "3",
    type: "message",
    title: "New Message",
    description: 'John Doe sent you a message: "Hey, how are you doing?"',
    timestamp: "3 hours ago",
    read: true,
    image: "/placeholder.svg?height=40&width=40",
    actionUrl: "/messages/john",
  },
  {
    id: "4",
    type: "system",
    title: "System Update",
    description: "Our app has been updated with new features. Check them out!",
    timestamp: "1 day ago",
    read: true,
    actionUrl: "/updates",
  },
  {
    id: "5",
    type: "match",
    title: "New Match!",
    description: "You matched with Michael Brown. Start a conversation!",
    timestamp: "2 days ago",
    read: true,
    image: "/placeholder.svg?height=40&width=40",
    actionUrl: "/chat/michael",
  },
  {
    id: "6",
    type: "like",
    title: "New Like",
    description: "Emma Wilson liked your profile. Check it out!",
    timestamp: "3 days ago",
    read: true,
    image: "/placeholder.svg?height=40&width=40",
    actionUrl: "/profile/emma",
  },
  {
    id: "7",
    type: "credit",
    title: "Subscription Renewed",
    description: "Your premium subscription has been renewed for another month.",
    timestamp: "5 days ago",
    read: true,
    actionUrl: "/subscription",
  },
  {
    id: "8",
    type: "system",
    title: "Security Alert",
    description: "We noticed a login from a new device. Was this you?",
    timestamp: "1 week ago",
    read: true,
    actionUrl: "/security",
  },
  {
    id: "9",
    type: "message",
    title: "Message from Support",
    description: "Your recent support ticket has been resolved.",
    timestamp: "2 weeks ago",
    read: true,
    actionUrl: "/support",
  },
  {
    id: "10",
    type: "like",
    title: "New Like",
    description: "James Wilson liked your profile. Check it out!",
    timestamp: "3 weeks ago",
    read: true,
    image: "/placeholder.svg?height=40&width=40",
    actionUrl: "/profile/james",
  },
]
