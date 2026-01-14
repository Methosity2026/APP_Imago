import { ChatRoom } from "@/components/chat-room"
import MainLayout from "@/layouts/main-layout"
import { usePage } from "@inertiajs/react"

interface PageProps {
    roomHash: string
  [key: string]: unknown
}

export default function ChatRoomPage() {
  const { roomHash } = usePage<PageProps>().props
  
  // Better username detection with multiple fallbacks
  const getCookie = (name: string) => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`))
      ?.split("=")[1]
  }
  
  const currentUsername = getCookie("aalias") || `User_${getCookie("aid") || "Guest"}`
  
  console.log("Chat Room - Current Username:", currentUsername, "Cookies:", document.cookie)

    return (
    <MainLayout>
      <ChatRoom roomHash={roomHash} currentUsername={currentUsername} />
    </MainLayout>
  )
}
