import { ChatroomListSimple } from "@/components/chatroom-list-simple"
import MainLayout from "@/layouts/main-layout"

export default function Chatrooms() {
  return (
      <MainLayout>
          <div className="min-h-dvh bg-background p-4">
              <ChatroomListSimple />
          </div>
      </MainLayout>
  );
}
