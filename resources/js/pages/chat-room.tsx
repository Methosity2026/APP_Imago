import { ChatRoom } from "@/components/chat-room"
import MainLayout from "@/layouts/main-layout"
import { usePage } from "@inertiajs/react"

interface PageProps {
  roomHash: string
  [key: string]: unknown
}

export default function ChatRoomPage() {
  const { roomHash } = usePage<PageProps>().props
  const currentUsername = document.cookie
    .split("; ")
    .find((row) => row.startsWith("aid="))
    ?.split("=")[1] || "Guest"

  return (
    <MainLayout>
      <ChatRoom roomHash={roomHash} currentUsername={currentUsername} />
    </MainLayout>
  )
}
