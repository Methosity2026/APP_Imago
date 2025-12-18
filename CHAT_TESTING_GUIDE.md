# Chat Feature Integration & Testing Guide

## Overview

The chat feature has been integrated into your Go-imago application with:
- **Backend**: Laravel API endpoints for room management and messaging
- **Frontend**: React/Inertia components with real-time messaging via PieSocket
- **Real-time**: WebSocket integration for instant message delivery

## What Was Implemented

### Backend (Laravel)
1. ✅ **API Routes** (`routes/api.php`):
   - `POST /api/chat/rooms` - Create a chat room
   - `GET /api/chat/rooms` - List all chat rooms
   - `POST /api/chat/messages` - Send a message
   - `POST /api/chat/reset-counter` - Reset message counter
   - `POST /api/chat/rooms/{room}/suspend` - Suspend a room
   - `POST /api/chat/rooms/{room}/unsuspend` - Unsuspend a room
   - `DELETE /api/chat/rooms/{room}` - Delete a room

2. ✅ **Frontend Routes** (`routes/web.php`):
   - `GET /chatrooms` - Chatrooms list page
   - `GET /chat/{roomHash}` - Individual chat room page

3. ✅ **Models**: `Room`, `ChatMessage`, `Chat`

### Frontend (React/Inertia)
1. ✅ **ChatroomListSimple Component** - Fetches and displays real chat rooms
2. ✅ **ChatRoom Component** - Full chat interface with real-time messaging
3. ✅ **Chat Room Page** - Individual chat room view

## Environment Setup

### Required Environment Variables

Add these to your `.env` file:

```env
# PieSocket Configuration (for real-time messaging)
PIEHOST_KEY=your_piesocket_key
PIEHOST_SECRET=your_piesocket_secret

# Optional: PieSocket WebSocket URL (if different from default)
PIESOCKET_URL=https://s14454.nyc1.piesocket.com
```

### Database Migrations

Ensure all migrations are run:

```bash
cd go-imago
php artisan migrate
```

## Testing the Chat Feature

### Step 1: Start the Application

```powershell
# Terminal 1: Laravel server
cd go-imago
php artisan serve

# Terminal 2: Vite dev server
cd go-imago
npm run dev
```

### Step 2: Create a Test Chat Room

You can create a room via API or through the frontend:

**Via API (using curl or Postman):**
```bash
POST http://127.0.0.1:8000/api/chat/rooms
Content-Type: application/json
AUTH: your_imago_auth_header_here

{
  "room": "Test Room",
  "username": "testuser",
  "primary_color": "#3b82f6",
  "secondary_color": "#f3f4f6"
}
```

**Response:**
```json
{
  "success": true,
  "room": {
    "id": 1,
    "room": "Test Room",
    "username": "testuser",
    "hash": "abc123...",
    ...
  },
  "join_hash": "abc123..."
}
```

### Step 3: Access Chatrooms Page

1. Navigate to: `http://127.0.0.1:8000/chatrooms`
2. You should see the list of chat rooms
3. Click on any room to open the chat interface

### Step 4: Test Real-time Messaging

1. Open the chat room: `http://127.0.0.1:8000/chat/{roomHash}`
2. Open the same URL in **another browser/incognito window** (to simulate two users)
3. Send messages from both windows
4. Messages should appear in real-time in both windows

### Step 5: Test API Endpoints

**List Rooms:**
```bash
GET http://127.0.0.1:8000/api/chat/rooms
AUTH: your_imago_auth_header_here
```

**Send Message:**
```bash
POST http://127.0.0.1:8000/api/chat/messages
Content-Type: application/json
AUTH: your_imago_auth_header_here

{
  "hash": "room_hash_here",
  "message": "Hello, world!",
  "uuid": "msg-123456789"
}
```

## Troubleshooting

### Issue: "Room not found"
- **Solution**: Ensure the room hash is correct. Check the database `rooms` table.

### Issue: WebSocket connection fails
- **Solution**: 
  1. Verify `PIEHOST_KEY` and `PIEHOST_SECRET` are set in `.env`
  2. Check browser console for WebSocket errors
  3. Ensure PieSocket credentials are valid

### Issue: Messages not appearing in real-time
- **Solution**:
  1. Check browser console for WebSocket connection status
  2. Verify PieSocket API is accessible
  3. Check network tab for WebSocket connection

### Issue: API returns 403
- **Solution**: Ensure the `AUTH` header is included with your valid Imago auth key

### Issue: Chatrooms list is empty
- **Solution**: 
  1. Create a test room via API first
  2. Check database `rooms` table has data
  3. Verify API endpoint is accessible

## Integration with Matches Feature

To integrate chat with matches:

1. **When user clicks "Send Chat Request" on a match:**
   ```typescript
   // In match-profile.tsx or match-card.tsx
   async function createChatRoom(matchId: number, matchAlias: string) {
     const response = await apiCall('post', '/chat/rooms', {
       room: matchAlias,
       username: currentUsername, // from cookie
       primary_color: '#3b82f6',
       secondary_color: '#f3f4f6'
     })
     
     // Redirect to chat room
     router.visit(`/chat/${response.data.join_hash}`)
   }
   ```

2. **Store chat room hash in match data** (optional):
   - Add `chatRoomHash` field to match profile
   - Link matches to chat rooms

## Next Steps

1. ✅ **Basic chat functionality** - DONE
2. ⏳ **Add message history loading** - Load previous messages when opening a room
3. ⏳ **Add typing indicators** - Show when someone is typing
4. ⏳ **Add read receipts** - Show message read status
5. ⏳ **Add file/image sharing** - Allow media in messages
6. ⏳ **Add notifications** - Notify users of new messages
7. ⏳ **Add user presence** - Show online/offline status

## Files Modified/Created

### Backend
- `routes/api.php` - Added chat API routes
- `routes/web.php` - Added chat room route
- `app/Http/Controllers/FrontendController.php` - Added getChatRoom method
- `app/Models/ChatMessage.php` - Fixed fillable fields

### Frontend
- `resources/js/components/chatroom-list-simple.tsx` - Updated to fetch real data
- `resources/js/components/chat-room.tsx` - **NEW** - Full chat interface
- `resources/js/pages/chat-room.tsx` - **NEW** - Chat room page

## Testing Checklist

- [ ] Chatrooms list page loads and displays rooms
- [ ] Can create a new chat room via API
- [ ] Can open a chat room from the list
- [ ] Can send messages in a chat room
- [ ] Messages appear in real-time (test with two browsers)
- [ ] Messages persist in database
- [ ] Search functionality works in chatrooms list
- [ ] Room colors (primary/secondary) are applied correctly
- [ ] WebSocket connection status indicator works
- [ ] Error handling works (room not found, connection failures)

---

**Ready to test!** Start with Step 1 and work through the testing steps above.






