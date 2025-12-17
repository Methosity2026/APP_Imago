import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, MessageCircle, Check, Clock } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"

// Imago Chat API room structure
interface ImagoChatRoom {
    ChatOwner: boolean
    Room_Name: string
    MBR_ID: number
    Guess: number
    GuessName: string
    JoinHash: string
    Status_Code: number
    Status_ChangedBy: number
    Status_Date: string
    PieHostID: number
}

export function ChatroomListSimple() {
    const [rooms, setRooms] = useState<ImagoChatRoom[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [accepting, setAccepting] = useState<string | null>(null)

    useEffect(() => {
        fetchRooms()
    }, [])

    async function fetchRooms() {
        setLoading(true)
        try {
            // Fetch from Imago Chat API
            const response: any = await apiCall('post', '/chat-list', {})
            const data = response?.data || {}
            const chatRooms = data?.ChatRoom || []
            setRooms(Array.isArray(chatRooms) ? chatRooms : [])
        } catch (err) {
            console.error('Failed to fetch chat rooms from Imago API', err)
            setRooms([])
        } finally {
            setLoading(false)
        }
    }

    async function acceptInvitation(roomName: string) {
        setAccepting(roomName)
        try {
            await apiCall('put', '/chat-accept', { room_name: roomName })
            // Refresh room list to show updated status
            await fetchRooms()
        } catch (err) {
            console.error('Failed to accept invitation', err)
            alert('Failed to accept invitation. Please try again.')
        } finally {
            setAccepting(null)
        }
    }

    const filteredRooms = rooms.filter((room) =>
        room.Room_Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.GuessName.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const getStatusBadge = (statusCode: number) => {
        switch (statusCode) {
            case 1: return { label: 'Pending', color: 'bg-yellow-500' }
            case 2: return { label: 'Waiting', color: 'bg-blue-500' }
            case 10: return { label: 'Active', color: 'bg-green-500' }
            case 20: return { label: 'Suspended', color: 'bg-gray-500' }
            case 99: return { label: 'Deleted', color: 'bg-red-500' }
            default: return { label: 'Unknown', color: 'bg-gray-400' }
        }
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
                        const status = getStatusBadge(room.Status_Code)
                        const canAccept = room.Status_Code === 1 // ForApproval status
                        const canChat = room.Status_Code === 10 // Active status
                        
                        return (
                            <div 
                                key={room.JoinHash} 
                                className="p-4 transition-colors hover:bg-gray-50"
                            >
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage 
                                            src={`https://avatar.iran.liara.run/public?username=${room.GuessName}`} 
                                            alt={room.GuessName} 
                                        />
                                        <AvatarFallback>
                                            {room.GuessName
                                                .split(' ')
                                                .map((n) => n[0])
                                                .join('')
                                                .toUpperCase()
                                                .slice(0, 2)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="truncate font-medium text-gray-900">{room.GuessName}</h3>
                                            <Badge className={`${status.color} text-white text-xs`}>
                                                {status.label}
                                            </Badge>
                                        </div>
                                        <p className="truncate text-sm text-gray-600">
                                            {room.ChatOwner ? 'You started this chat' : 'Invited you to chat'}
                                        </p>
                                    </div>

                                    {canAccept && (
                                        <Button
                                            size="sm"
                                            onClick={() => acceptInvitation(room.Room_Name)}
                                            disabled={accepting === room.Room_Name}
                                            className="bg-green-600 hover:bg-green-700"
                                        >
                                            {accepting === room.Room_Name ? (
                                                <ClipLoader size={14} color="#fff" />
                                            ) : (
                                                <>
                                                    <Check className="h-4 w-4 mr-1" />
                                                    Accept
                                                </>
                                            )}
                                        </Button>
                                    )}

                                    {canChat && (
                                        <Link href={`/chat/${room.JoinHash}`}>
                                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                                Open Chat
                                            </Button>
                                        </Link>
                                    )}

                                    {room.Status_Code === 2 && (
                                        <div className="flex items-center gap-1 text-blue-600 text-sm">
                                            <Clock className="h-4 w-4" />
                                            <span>Waiting...</span>
                                        </div>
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
