const jwt = require("jsonwebtoken");
const appEvents = require("../utils/events");

function initChat(io) {
  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace("Bearer ", "");

    if (token) {
      try {
        socket.user = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        return next(new Error("Invalid token"));
      }
    }
    next();
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("joinRoom", (roomName) => {
      const room = roomName || "general";
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
      io.to(room).emit("systemMessage", `${socket.user?.username || socket.id} joined ${room}`);
    });

    socket.on("chatMessage", (payload) => {
      const data = typeof payload === "string" ? { text: payload } : payload || {};
      const room = data.room || "general";
      const sender = socket.user?.username || data.sender || socket.id;
      const text = data.text || data.message || "";

      if (!text) return;

      console.log(`[${room}] ${sender}: ${text}`);
      appEvents.emit("chat:message", { room, sender });

      io.to(room).emit("chatMessage", {
        room,
        sender,
        text,
        timestamp: new Date().toISOString()
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = initChat;
