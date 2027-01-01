import type { Seat } from "@duel/shared";
import type { createRoomService } from "../rooms/roomService.ts";
import { broadcast } from "./roomHandlers.ts";
import { respond, type IoServer, type IoSocket } from "./types.ts";

export function registerGameHandlers(io: IoServer, socket: IoSocket, rooms: ReturnType<typeof createRoomService>) {
  const move = (run: (code: string, seat: Seat) => Promise<void>) => async () => {
    const { code, seat } = socket.data;
    if (!code || seat === undefined) throw new Error("Join a room first");
    await run(code, seat);
    await broadcast(io, rooms, code);
    return null;
  };

  socket.on("game:pick", (p, ack) =>
    respond(ack, move((code, seat) => rooms.pick(code, seat, String(p?.trait), Number(p?.round), p?.power))));
  socket.on("game:scout", (p, ack) =>
    respond(ack, move((code, seat) => rooms.scout(code, seat, String(p?.trait), Number(p?.round)))));
}
