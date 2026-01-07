import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, MessageCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"

// Local room structure (from SQLite database)
interface LocalRoom {
    id: number
    room: string
    username: string
    owner: string
    message_count: number
    hash: string
    suspended_at: string | null
    primary_chat_color: string
    secondary_chat_color: string
    created_at: string
    updated_at: string
}

export function ChatroomListSimple() {
    const [rooms, setRooms] = useState<LocalRoom[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        fetchRooms()
    }, [])

    async function fetchRooms() {
        setLoading(true)
        try {
            // Fetch from LOCAL database (SQLite)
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

    const getStatusBadge = (room: LocalRoom) => {
        if (room.suspended_at) {
            return { label: 'Suspended', color: 'bg-gray-500' }
        }
        return { label: 'Active', color: 'bg-green-500' }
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
                    {searchQuery ? 'No rooms found matching your search.' : 'No chat rooms yet. Start a conversation from a match profile!'}
                </div>
            ) : (
                <div className="divide-y">
                    {filteredRooms.map((room) => {
                        const status = getStatusBadge(room)
                        const isSuspended = !!room.suspended_at
                        
                        return (
                            <div 
                                key={room.hash} 
                                className="p-4 transition-colors hover:bg-gray-50"
                            >
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage 
                                            src={`https://avatar.iran.liara.run/public?username=${room.room}`} 
                                            alt={room.room} 
                                        />
                                        <AvatarFallback style={{ backgroundColor: room.primary_chat_color || '#3b82f6' }}>
                                            {room.room
                                                .split(' ')
                                                .map((n) => n[0])
                                                .join('')
                                                .toUpperCase()
                                                .slice(0, 2)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="truncate font-medium text-gray-900">{room.room}</h3>
                                            <Badge className={`${status.color} text-white text-xs`}>
                                                {status.label}
                                            </Badge>
                                            {room.message_count > 0 && (
                                                <Badge className="bg-red-500 text-white text-xs">
                                                    {room.message_count}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="truncate text-sm text-gray-600">
                                            Started by {room.owner}
                                        </p>
                                    </div>

                                    {!isSuspended && (
                                        <Link href={`/chat/${room.hash}`}>
                                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                                Open Chat
                                            </Button>
                                        </Link>
                                    )}

                                    {isSuspended && (
                                        <span className="text-sm text-gray-500">Suspended</span>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
