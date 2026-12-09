const EventEmitter = require("events");

const appEvents = new EventEmitter();

appEvents.on("user:signup", (user) => {
  console.log(`[event] user registered: ${user.username} (${user.email})`);
});

appEvents.on("user:login", (user) => {
  console.log(`[event] user logged in: ${user.username}`);
});

appEvents.on("note:created", (note) => {
  console.log(`[event] note created: ${note._id} by ${note.owner}`);
});

appEvents.on("note:updated", (note) => {
  console.log(`[event] note updated: ${note._id}`);
});

appEvents.on("note:deleted", (noteId) => {
  console.log(`[event] note deleted: ${noteId}`);
});

appEvents.on("chat:message", ({ room, sender }) => {
  console.log(`[event] chat activity in ${room} by ${sender}`);
});

module.exports = appEvents;
