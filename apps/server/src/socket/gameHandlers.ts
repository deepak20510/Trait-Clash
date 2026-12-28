import type { createRoomService } from "../rooms/roomService.ts";
import { broadcast } from "./roomHandlers.ts";
import { respond, type IoServer, type IoSocket } from "./types.ts";

export function registerGameHandlers(io: IoServer, socket: IoSocket, rooms: ReturnType<typeof createRoomService>) {
  socket.on("game:pick", (p, ack) =>
    respond(ack, async () => {
      const { code, seat } = socket.data;
      if (!code || seat === undefined) throw new Error("Join a room first");
      await rooms.pick(code, seat, String(p?.trait), Number(p?.round));
      await broadcast(io, rooms, code);
      return null;
    }));
}
