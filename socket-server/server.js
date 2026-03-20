require("dotenv").config();
const { createServer } = require("http");
const { Server } = require("socket.io");
const axios = require("axios");

const PORT = process.env.PORT || 3001;
const LARAVEL_URL = process.env.LARAVEL_URL || "http://127.0.0.1:8000";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN
  ? process.env.ALLOWED_ORIGIN.split(",")
  : ["http://127.0.0.1:8000", "http://localhost:5173"];

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGIN,
  },
});

// --- Auth Middleware ---
// Validates atoken + aid via Laravel /api/me endpoint.
// Stores validated username in socket.data for use in event handlers.
io.use(async (socket, next) => {
  const { atoken, aid, aalias } = socket.handshake.auth || {};
  if (!atoken || !aid) {
    console.log("[Auth] Rejected: missing atoken or aid");
    return next(new Error("Unauthorized: missing credentials"));
  }

  try {
    const res = await axios.get(`${LARAVEL_URL}/api/me`, {
      headers: {
        "X-Token": atoken,
        "X-MbrId": aid,
        "X-Alias": aalias || "",
      },
    });
    socket.data.username = res.data.username;
    socket.data.mbrId = res.data.mbrId;
    console.log(`[Auth] Validated: ${socket.data.username} (MBR_ID=${socket.data.mbrId})`);
    next();
  } catch (err) {
    console.log("[Auth] Rejected: /api/me validation failed", err.message);
    next(new Error("Unauthorized: invalid credentials"));
  }
});

// --- Connection Handler ---
io.on("connection", (socket) => {
  console.log(`[Connect] ${socket.data.username} (${socket.id})`);

  // --- Join Room ---
  socket.on("join_room", (roomHash) => {
    if (!roomHash || typeof roomHash !== "string") return;
    socket.join(roomHash);
    socket.data.roomHash = roomHash;
    console.log(`[Join] ${socket.data.username} joined room ${roomHash}`);
  });

  // --- Leave Room ---
  socket.on("leave_room", (roomHash) => {
    if (!roomHash || typeof roomHash !== "string") return;
    socket.leave(roomHash);
    console.log(`[Leave] ${socket.data.username} left room ${roomHash}`);
  });

  // --- Send Message ---
  // 1. Persist via Laravel POST /api/chat/messages
  // 2. Broadcast to all clients in the room
  // SECURITY: sender is ALWAYS socket.data.username (validated at handshake)
  socket.on("send_message", async (data, callback) => {
    const { roomHash, message, uuid } = data || {};
    const sender = socket.data.username; // NEVER trust client-sent sender

    if (!roomHash || !message) {
      if (typeof callback === "function") callback({ error: "Missing roomHash or message" });
      return;
    }

    try {
      // Persist message via Laravel API
      const res = await axios.post(`${LARAVEL_URL}/api/chat/messages`, {
        hash: roomHash,
        message,
        uuid: uuid || undefined,
        sender,
      });

      const saved = res.data?.message;
      const payload = {
        uuid: saved?.uuid || uuid,
        sender,
        message,
        created_at: saved?.created_at || new Date().toISOString(),
      };

      // Broadcast to all clients in the room (including sender)
      io.to(roomHash).emit("new_message", payload);

      console.log(`[Message] ${sender} -> ${roomHash}: ${message.substring(0, 50)}`);
      if (typeof callback === "function") callback({ success: true });
    } catch (err) {
      console.error(`[Message Error] ${sender} -> ${roomHash}:`, err.message);
      if (typeof callback === "function") callback({ error: "Failed to save message" });
    }
  });

  // --- Disconnect ---
  socket.on("disconnect", (reason) => {
    console.log(`[Disconnect] ${socket.data.username} (${reason})`);
  });
});

// --- Start Server ---
httpServer.listen(PORT, () => {
  console.log(`Socket.IO server running on port ${PORT}`);
  console.log(`CORS origins: ${ALLOWED_ORIGIN.join(", ")}`);
  console.log(`Laravel URL: ${LARAVEL_URL}`);
});
