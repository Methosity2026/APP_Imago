# Imago Chat API Integration - Complete

## ✅ What Was Implemented

### 1. **Backend Integration (ApiController.php)**
Added 5 new methods to integrate with Imago Chat API:

- `getChatList()` - Fetches user's chatrooms from Imago API
- `requestChat()` - Requests a new chat with a match
- `acceptChat()` - Accepts a chat invitation  
- `suspendChat()` - Suspends an active chat
- `reactivateChat()` - Reactivates a suspended chat

All methods use existing Imago auth cookies (`atoken`, `aid`) and call `https://imago.pcscloud.net` via `CurlHelper`.

### 2. **API Routes (routes/web.php)**
Added 5 new API endpoints:
```
POST /api/chat-list
POST /api/chat-request
PUT  /api/chat-accept
PUT  /api/chat-suspend
PUT  /api/chat-reactivate
```

### 3. **Frontend Chat List (chatroom-list-simple.tsx)**
Completely refactored to:
- Fetch rooms from **Imago Chat API** (not local database)
- Display **status badges** (Pending, Waiting, Active, Suspended)
- Show **Accept button** for pending invitations (Status 1)
- Show **Open Chat button** for active chats (Status 10)
- Show **Waiting indicator** for sent requests (Status 2)

### 4. **Authentication Middleware**
✅ **Re-enabled `imagoauth` middleware** for chat routes:
```php
Route::middleware(['imagoauth'])->group(function () {
    Route::get('/chatrooms', ...);
    Route::get('/chat/{roomHash}', ...);
});
```

### 5. **CurlHelper**
Added `put()` method to support Chat_Accept, Chat_Suspend, and Chat_ReActivate endpoints.

---

## 🔄 Chat Flow (How It Works)

### **Step 1: Request Chat (from Match Profile)**
```
User clicks "Send Chat Request" on match profile
  ↓
POST /api/chat-request
  ↓
Imago API creates 2 rooms:
  - MBR room: Status 2 (Waiting)
  - Guest room: Status 1 (ForApproval)
```

### **Step 2: Accept Invitation**
```
Guest opens /chatrooms
  ↓
Sees invitation with "Accept" button
  ↓
PUT /api/chat-accept
  ↓
Both rooms become Status 10 (Active)
```

### **Step 3: Chat Realtime**
```
Both users open /chat/{JoinHash}
  ↓
Subscribe to PieSocket channel (roomId = JoinHash)
  ↓
Messages sent via POST /api/chat/messages
  ↓
Backend saves locally + publishes to PieSocket
  ↓
Both users receive realtime updates
```

### **Step 4: Suspend (Optional)**
```
User clicks "Suspend"
  ↓
PUT /api/chat-suspend
  ↓
Both rooms become Status 20 (Suspended)
  ↓
Only suspender can reactivate
```

---

## 📊 Chat Status Codes

| Code | Name        | Description                          |
|------|-------------|--------------------------------------|
| 1    | ForApproval | Guest needs to accept invitation     |
| 2    | Waiting     | Requester waiting for guest response |
| 10   | Active      | Both users can chat                  |
| 20   | Suspended   | Chat temporarily closed              |
| 99   | ToDelete    | Marked for deletion                  |

---

## 🗃️ Data Storage Model

### **Rooms (managed by Imago API)**
- Fetched via `ChatList` endpoint
- Structure: `Room_Name`, `JoinHash`, `Status_Code`, etc.
- **NOT stored locally** (always fetch fresh from Imago)

### **Messages (stored locally)**
- Table: `chat_messages`
- Columns: `uuid`, `room`, `room_hash`, `sender`, `message`, `created_at`
- Linked to room via `room_hash` = `JoinHash`

### **Realtime (PieSocket)**
- Channel ID: `JoinHash` (from Imago API)
- Events: `new_message`, `system:member_joined`, `system:member_left`

---

## 🚀 How to Use (For Client)

### **1. Send Chat Request (from Match Profile page)**
Add a button on the match profile page:

```typescript
async function sendChatRequest(matchId: number, matchAlias: string) {
  const response = await apiCall('post', '/chat-request', {
    talkto_mbr: matchId,
    talkto_alias: matchAlias,
    invitation_text: 'Hi, let's chat!'
  })
  
  if (response.data.MBR_RoomCreated) {
    alert('Chat request sent!')
    router.visit('/chatrooms')
  }
}
```

### **2. Accept Invitation (chatrooms page)**
Already implemented. User clicks "Accept" button.

### **3. Chat (chat room page)**
Already implemented. Realtime messaging with emoji picker + presence.

### **4. Suspend Chat (future)**
Can add a "Suspend" button in chat header:

```typescript
async function suspendChat(roomName: string) {
  await apiCall('put', '/chat-suspend', { room_name: roomName })
  router.visit('/chatrooms')
}
```

---

## ✅ Production Checklist

1. ✅ Imago Chat API integration complete
2. ✅ Authentication middleware re-enabled
3. ✅ Status management (ForApproval, Waiting, Active, Suspended)
4. ✅ Frontend displays status badges and action buttons
5. ✅ Realtime messaging via PieSocket
6. ✅ Emoji picker + presence working
7. ⏳ **TODO**: Add "Send Chat Request" button on match profile page
8. ⏳ **TODO**: Test with real Imago accounts (not test data)
9. ⏳ **TODO**: Switch to MySQL for production database
10. ⏳ **TODO**: Add suspend/reactivate UI in chat header (optional)

---

## 🔧 Environment Variables Required

```env
# Imago API (already configured)
IMAGO_API_BASE=https://imago.pcscloud.net
IMAGO_AUTH_HEADER=A9F3X2G7L5Q8W1D6Z

# PieSocket (already configured)
PIEHOST_KEY=bpxCB4HHdvduVO6bmQ29I5tKgY0vyGMWRRgNtYx
PIEHOST_SECRET=Y0ZWhAuFg1ngPYEpUIFwGNQxo6yHVKxG
VITE_PIESOCKET_KEY=bpxCB4HHdvduVO6bmQ29I5tKgY0vyGMWRRgNtYx

# Database (SQLite for testing, MySQL for production)
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

---

## 📝 Notes

- **Room names** from Imago API follow format: `0000000003-0000000015` (padded MBR IDs)
- **JoinHash** is used as the PieSocket channel ID (same as our local `hash` field)
- **Messages** are stored locally for performance (Imago API doesn't store messages)
- **Presence** shows member IDs for now (can upgrade to display names later)
- **Test data** (Sarah Johnson, etc.) should be deleted before production

---

## 🎯 Next Steps

1. Add "Send Chat Request" button on match profile page
2. Test full flow with real Imago user accounts
3. Delete test rooms from local database
4. Deploy to production with MySQL database
5. Optional: Add suspend/reactivate controls in chat UI

