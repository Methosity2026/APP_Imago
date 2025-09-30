import { ChatroomListSimple } from "@/components/chatroom-list-simple"
import MainLayout from "@/layouts/main-layout"

export default function Chatrooms() {
  return (
      <MainLayout>
          <div className="min-h-screen bg-gray-50 p-4">
              <ChatroomListSimple />
          </div>
      </MainLayout>
  );
}
