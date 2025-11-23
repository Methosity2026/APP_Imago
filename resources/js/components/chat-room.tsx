import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ArrowLeft, Send } from "lucide-react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"

interface ChatMessage {
  id?: number
  uuid?: string
  room?: string
  room_hash?: string
  sender: string
  message: string
  created_at?: string
}

interface Room {
  id: number
  room: string
  username: string
  hash: string
  primary_chat_color?: string
  secondary_chat_color?: string
}

interface ChatRoomProps {
  roomHash: string
  currentUsername?: string
}

export function ChatRoom({ roomHash, currentUsername }: ChatRoomProps) {
  const [room, setRoom] = useState<Room | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [socket, setSocket] = useState<WebSocket | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const currentUser = currentUsername || "testuser"

  useEffect(() => {
    fetchRoom()
    return () => socket?.close()
  }, [roomHash])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function fetchRoom() {
    setLoading(true)
    try {
      const roomsResponse: any = await apiCall("get", "/chat/rooms", {})
      const rooms = roomsResponse?.data?.data || roomsResponse?.data || []
      const found = Array.isArray(rooms) ? rooms.find((r: Room) => r.hash === roomHash) : null

      if (found) {
        setRoom(found)
        await fetchMessages(found.hash)
        initializeSocket(found)
      } else {
        console.error("Room not found")
      }
    } catch (e) {
      console.error("Failed to fetch room", e)
    } finally {
      setLoading(false)
    }
  }

  async function fetchMessages(hash: string) {
    try {
      const messagesResponse: any = await apiCall("get", "/chat/messages", { hash })
      const fetchedMessages = messagesResponse?.data?.messages || []
      if (Array.isArray(fetchedMessages)) {
        setMessages(fetchedMessages)
      } else {
        setMessages([])
      }
    } catch (error) {
      console.error("Failed to fetch messages", error)
      setMessages([])
    }
  }

  function initializeSocket(roomData: Room) {
    // Use hash for channel ID to match backend and avoid encoding issues
    const wsUrl = `wss://s14454.nyc1.piesocket.com/v3/${roomData.hash}?api_key=${
      import.meta.env.VITE_PIESOCKET_KEY || "bpxCB4HHe37Y0ZzW4HH"
    }`

    try {
      const ws = new WebSocket(wsUrl)
      ws.onopen = () => {
        console.log("Connected to chat")
        setSocket(ws)
      }
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.event === "new_message" && data.data) {
            setMessages((prev) => [
              ...prev,
              { uuid: data.data.uuid, sender: data.data.sender, message: data.data.message, created_at: new Date().toISOString() },
            ])
          }
        } catch (err) {
          console.error("Error parsing message", err)
        }
      }
      ws.onerror = (error) => console.error("WebSocket error", error)
      ws.onclose = () => {
        console.log("Disconnected from chat")
        setSocket(null)
      }
      setSocket(ws)
    } catch (err) {
      console.error("Failed to initialize socket", err)
      // Socket connection failed, but messages can still be sent via API
    }
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || !room || sending) return

    setSending(true)
    const messageUuid = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    try {
      await apiCall("post", "/chat/messages", { hash: room.hash, message: newMessage, uuid: messageUuid })
      setMessages((prev) => [...prev, { uuid: messageUuid, sender: currentUser, message: newMessage, created_at: new Date().toISOString() }])
      setNewMessage("")
    } catch (err) {
      console.error("Failed to send message", err)
      alert("Failed to send message. Please try again.")
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#111827]">
        <ClipLoader size={32} color="#3b82f6" />
      </div>
    )
  }

  if (!room) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#111827]">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-white">Room not found</h2>
          <Link href="/chatrooms">
            <Button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white">Back to Chatrooms</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-[#111827]">
      {/* header */}
      <div className="border-b border-gray-800 bg-[#1f2937] px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/chatrooms">
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-gray-700">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <Avatar>
            <AvatarImage src={`https://avatar.iran.liara.run/public?username=${room.username}`} alt={room.username} />
            <AvatarFallback className="bg-gray-700 text-gray-300">
              {room.username.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="font-semibold text-white">{room.room}</h2>
            <p className="text-sm text-gray-400">@{room.username}</p>
          </div>
          {socket && <div className="h-2 w-2 rounded-full bg-green-500" title="Connected" />}
        </div>
      </div>

      {/* messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isOwn = msg.sender === currentUser
              return (
                <div key={msg.uuid || idx} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-2 ${
                      isOwn ? "bg-blue-600 text-white" : "bg-[#1f2937] text-gray-200"
                    }`}
                  >
                    {!isOwn && (
                      <p className="mb-1 text-xs font-semibold text-gray-400">
                        {msg.sender}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                    {msg.created_at && (
                      <p className={`mt-1 text-xs ${isOwn ? "text-blue-200" : "text-gray-500"}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* input */}
      <div className="border-t border-gray-800 bg-[#1f2937] p-4">
        <form onSubmit={sendMessage} className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              disabled={sending}
              className="flex-1 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-gray-600"
            />
            <Button type="submit" disabled={sending || !newMessage.trim()} className="bg-blue-600 hover:bg-blue-700 text-white">
              {sending ? <ClipLoader size={16} color="#ffffff" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
