import { createServer } from "node:http";
import { Server } from "socket.io";
import type { RoomStore } from "./rooms/RoomStore.ts";
import { createRoomService } from "./rooms/roomService.ts";
import { registerGameHandlers } from "./socket/gameHandlers.ts";
import { registerRoomHandlers } from "./socket/roomHandlers.ts";
import type { IoServer } from "./socket/types.ts";

export function createApp(store: RoomStore, clientOrigin: string) {
  const http = createServer((req, res) => {
    res.writeHead(req.url === "/health" ? 200 : 404).end(req.url === "/health" ? "ok" : "not found");
  });
  const io: IoServer = new Server(http, { cors: { origin: clientOrigin } });
  const rooms = createRoomService(store);

  io.on("connection", (socket) => {
    // A new feature (chat, rematch, ...) is one new handler file plus one line here.
    registerRoomHandlers(io, socket, rooms);
    registerGameHandlers(io, socket, rooms);
  });

  return { http, io };
}
