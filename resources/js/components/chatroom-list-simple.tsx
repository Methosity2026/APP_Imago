import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, MessageCircle } from "lucide-react"

const chatrooms = [
    {
        id: 1,
        name: 'Sarah Johnson',
        avatar: 'https://avatar.iran.liara.run/public',
        lastMessage: 'Hey! How was your weekend?',
        timestamp: '2 min ago',
        unreadCount: 3,
        isOnline: true,
    },
    {
        id: 2,
        name: 'Mike Chen',
        avatar: 'https://avatar.iran.liara.run/public',
        lastMessage: 'Thanks for the help with the project',
        timestamp: '1 hour ago',
        unreadCount: 0,
        isOnline: false,
    },
    {
        id: 3,
        name: 'Emma Wilson',
        avatar: 'https://avatar.iran.liara.run/public',
        lastMessage: 'Can we reschedule our meeting?',
        timestamp: '3 hours ago',
        unreadCount: 1,
        isOnline: true,
    },
    {
        id: 4,
        name: 'David Brown',
        avatar: 'https://avatar.iran.liara.run/public',
        lastMessage: 'Great job on the presentation!',
        timestamp: 'Yesterday',
        unreadCount: 0,
        isOnline: false,
    },
    {
        id: 5,
        name: 'Lisa Garcia',
        avatar: 'https://avatar.iran.liara.run/public',
        lastMessage: "Let me know when you're free",
        timestamp: '2 days ago',
        unreadCount: 2,
        isOnline: true,
    },
];

export function ChatroomListSimple() {
  return (
      <div className="mx-auto rounded-lg border bg-white shadow-sm">
          <div className="border-b p-4">
              <div className="mb-4 flex items-center gap-2">
                  <MessageCircle className="h-6 w-6 text-blue-600" />
                  <h2 className="text-xl font-semibold">Messages</h2>
              </div>
              <div className="relative">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                  <Input placeholder="Search conversations..." className="pl-10" />
              </div>
          </div>

          <div className="divide-y">
              {chatrooms.map((chat) => (
                  <div key={chat.id} className="cursor-pointer p-4 transition-colors hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                          <div className="relative">
                              <Avatar>
                                  <AvatarImage src={`https://avatar.iran.liara.run/public?x=${Math.round(Math.random() * 10)}`} alt={chat.name} />
                                  <AvatarFallback>
                                      {chat.name
                                          .split(' ')
                                          .map((n) => n[0])
                                          .join('')}
                                  </AvatarFallback>
                              </Avatar>
                              {chat.isOnline && (
                                  <div className="absolute -right-1 -bottom-1 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                              )}
                          </div>

                          <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                  <h3 className="truncate font-medium text-gray-900">{chat.name}</h3>
                                  <span className="text-xs text-gray-500">{chat.timestamp}</span>
                              </div>
                              <p className="truncate text-sm text-gray-600">{chat.lastMessage}</p>
                          </div>

                          {chat.unreadCount > 0 && (
                              <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">
                                  {chat.unreadCount}
                              </Badge>
                          )}
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );
}
