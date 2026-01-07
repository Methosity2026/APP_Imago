import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ArrowLeft, Send, Smile } from "lucide-react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"
// @ts-expect-error piesocket-js has no type definitions
import PieSocket from "piesocket-js"
import EmojiPicker, { type EmojiClickData } from "emoji-picker-react"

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
  const [connected, setConnected] = useState(false)
  const [members, setMembers] = useState<string[]>([])
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
  const currentUser = currentUsername || "testuser"
  const piesocketRef = useRef<PieSocket | null>(null)
  const channelRef = useRef<unknown>(null)

    useEffect(() => {
        fetchRoom()
    }, [roomHash])

    useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

  useEffect(() => {
    if (!room?.hash) return

    const apiKey: string | undefined = import.meta.env.VITE_PIESOCKET_KEY
    if (!apiKey) {
      console.error("Missing VITE_PIESOCKET_KEY; realtime presence/messages will be disabled.")
      setConnected(false)
      setMembers([])
      return
    }

    let cancelled = false
    setConnected(false)
    setMembers([])

    const piesocket = new PieSocket({
      clusterId: "s14454.nyc1",
      apiKey,
      notifySelf: true,
      userId: String(currentUser),
      presence: true,
    })

    piesocketRef.current = piesocket

    const subscribeToRoom = async () => {
      try {
        // IMPORTANT: subscribe to room.hash to match backend publish (roomId = $room->hash)
        const ch = await piesocket.subscribe(room.hash)
        if (cancelled) return

        channelRef.current = ch
        setConnected(true)

        const updateMembersFromPresencePayload = (payload: unknown) => {
          const membersPayload = (payload as { members?: Array<{ user?: string }> })?.members
          if (!Array.isArray(membersPayload)) return
          const next = Array.from(new Set(membersPayload.map((m) => m?.user).filter(Boolean) as string[]))
          setMembers(next)
        }

        // Presence events
        ch.listen("system:member_joined", updateMembersFromPresencePayload)
        ch.listen("system:member_left", updateMembersFromPresencePayload)

        // Chat messages
        ch.listen("new_message", (payload: unknown) => {
          const data = (payload as { data?: unknown })?.data ?? payload
          const msg = data as { uuid?: string; id?: string; sender?: string; message?: string } | null
          if (!msg) return

          const uuid = msg.uuid ?? msg.id
          const sender = msg.sender ?? "Unknown"
          const message = msg.message ?? ""
          if (!message) return

          setMessages((prev) => {
            if (uuid && prev.some((m) => m.uuid === uuid)) return prev
            return [...prev, { uuid, sender, message, created_at: new Date().toISOString() }]
          })
        })
      } catch (err) {
        console.error("Failed to subscribe to PieSocket room", err)
        setConnected(false)
      }
    }

    void subscribeToRoom()

    return () => {
      cancelled = true
      channelRef.current = null
      piesocketRef.current = null
      setConnected(false)
      setMembers([])
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(piesocket as any)?.disconnect?.()
      } catch {
        // ignore
      }
    }
  }, [room?.hash, currentUser])

    async function fetchRoom() {
        setLoading(true)
        try {
            // Fetch all rooms from LOCAL database
            const response: any = await apiCall('get', '/chat/rooms', {})
            const chatRooms = response?.data?.data || response?.data || []
            
            // Find room by hash (matching the URL parameter)
            const localRoom = chatRooms.find((r: any) => r.hash === roomHash)
            
            if (localRoom) {
                // Map local data to our Room interface
                setRoom({
                    id: localRoom.id,
                    room: localRoom.room,
                    username: localRoom.username,
                    hash: localRoom.hash,
                    primary_chat_color: localRoom.primary_chat_color,
                    secondary_chat_color: localRoom.secondary_chat_color,
                })
                // Fetch message history from local database
                await fetchMessages(localRoom.hash)
            } else {
                console.error("Room not found in local database")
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

    async function sendMessage(e: React.FormEvent) {
        e.preventDefault()
        if (!newMessage.trim() || !room || sending) return

        setSending(true)
    const messageUuid =
      typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`
    const optimistic: ChatMessage = { uuid: messageUuid, sender: currentUser, message: newMessage, created_at: new Date().toISOString() }
    try {
      // Optimistic UI update (feels instant). SDK events will be deduped by uuid.
      setMessages((prev) => [...prev, optimistic])
            setNewMessage("")
      setShowEmojiPicker(false)

      await apiCall("post", "/chat/messages", { hash: room.hash, message: newMessage, uuid: messageUuid, sender: currentUser })
        } catch (err) {
      console.error("Failed to send message", err)
      setMessages((prev) => prev.filter((m) => m.uuid !== messageUuid))
      alert("Failed to send message. Please try again.")
        } finally {
            setSending(false)
        }
    }

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setNewMessage((prev) => `${prev}${emojiData.emoji}`)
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
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-gray-400">
              <span>@{room.username}</span>
              <span className="text-gray-600">•</span>
              <span>Online: {members.length}</span>
              {members.length > 0 && (
                <span className="max-w-[55vw] truncate text-gray-500 sm:max-w-[32rem]">
                  {members.join(", ")}
                </span>
              )}
            </div>
          </div>
          {connected && <div className="h-2 w-2 rounded-full bg-green-500" title="Connected" />}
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
      <div className="relative border-t border-gray-800 bg-[#1f2937] p-4">
                <form onSubmit={sendMessage} className="mx-auto max-w-3xl">
                    <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0 text-gray-400 hover:text-white hover:bg-gray-700"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              aria-label="Open emoji picker"
            >
              <Smile className="h-5 w-5" />
            </Button>
                        <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
              disabled={sending}
              onKeyDown={(e) => {
                if (e.key === "Escape") setShowEmojiPicker(false)
              }}
              className="flex-1 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-gray-600"
                        />
            <Button type="submit" disabled={sending || !newMessage.trim()} className="bg-blue-600 hover:bg-blue-700 text-white">
              {sending ? <ClipLoader size={16} color="#ffffff" /> : <Send className="h-5 w-5" />}
                        </Button>
                    </div>
                </form>

        {showEmojiPicker && (
          <div className="absolute bottom-[calc(100%+12px)] left-4 z-50">
            <EmojiPicker theme={"dark" as any} onEmojiClick={handleEmojiClick} />
          </div>
        )}
            </div>
        </div>
    )
}
