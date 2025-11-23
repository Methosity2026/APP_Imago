import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, MessageCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"

interface Room {
    id: number
    room: string
    username: string
    owner: string
    message_count: number
    hash: string
    primary_chat_color?: string
    secondary_chat_color?: string
    created_at: string
    updated_at: string
}

export function ChatroomListSimple() {
    const [rooms, setRooms] = useState<Room[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        fetchRooms()
    }, [])

    async function fetchRooms() {
        setLoading(true)
        try {
            const response: any = await apiCall('get', '/chat/rooms', {})
            const data = response?.data?.data || response?.data || []
            setRooms(Array.isArray(data) ? data : [])
        } catch (err) {
            console.error('Failed to fetch chat rooms', err)
            setRooms([])
        } finally {
            setLoading(false)
        }
    }

    const filteredRooms = rooms.filter((room) =>
        room.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.username.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const formatTimestamp = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffMins = Math.floor(diffMs / 60000)
        const diffHours = Math.floor(diffMs / 3600000)
        const diffDays = Math.floor(diffMs / 86400000)

        if (diffMins < 1) return 'Just now'
        if (diffMins < 60) return `${diffMins} min ago`
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
        return date.toLocaleDateString()
    }

    return (
        <div className="mx-auto rounded-lg border bg-white shadow-sm">
            <div className="border-b p-4">
                <div className="mb-4 flex items-center gap-2">
                    <MessageCircle className="h-6 w-6 text-blue-600" />
                    <h2 className="text-xl font-semibold">Messages</h2>
                </div>
                <div className="relative">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                    <Input 
                        placeholder="Search conversations..." 
                        className="pl-10" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center p-8">
                    <ClipLoader size={24} color="#3b82f6" />
                </div>
            ) : filteredRooms.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    {searchQuery ? 'No rooms found matching your search.' : 'No chat rooms yet. Start a conversation!'}
                </div>
            ) : (
                <div className="divide-y">
                    {filteredRooms.map((room) => (
                        <Link 
                            key={room.id} 
                            href={`/chat/${room.hash}`}
                            className="block cursor-pointer p-4 transition-colors hover:bg-gray-50"
                        >
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Avatar>
                                        <AvatarImage 
                                            src={`https://avatar.iran.liara.run/public?username=${room.username}`} 
                                            alt={room.username} 
                                        />
                                        <AvatarFallback>
                                            {room.username
                                                .split(' ')
                                                .map((n) => n[0])
                                                .join('')
                                                .toUpperCase()
                                                .slice(0, 2)}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between">
                                        <h3 className="truncate font-medium text-gray-900">{room.room}</h3>
                                        <span className="text-xs text-gray-500">{formatTimestamp(room.updated_at)}</span>
                                    </div>
                                    <p className="truncate text-sm text-gray-600">@{room.username}</p>
                                </div>

                                {room.message_count > 0 && (
                                    <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">
                                        {room.message_count}
                                    </Badge>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
