import type { Session } from "@duel/shared";
import { listDecks } from "../decks/registry.ts";
import { viewFor, type createRoomService } from "../rooms/roomService.ts";
import { respond, type IoServer, type IoSocket } from "./types.ts";

type Rooms = ReturnType<typeof createRoomService>;

export async function broadcast(io: IoServer, rooms: Rooms, code: string) {
  const room = await rooms.get(code);
  if (!room) return;
  for (const s of await io.in(code).fetchSockets()) s.emit("game:state", viewFor(room, s.data.seat!));
}

export function registerRoomHandlers(io: IoServer, socket: IoSocket, rooms: Rooms) {
  async function enter(session: Session) {
    const seat = await rooms.seatOf(session);
    if (socket.data.code) await socket.leave(socket.data.code);
    socket.data.code = session.code;
    socket.data.seat = seat;
    await socket.join(session.code);
    await broadcast(io, rooms, session.code);
    return session;
  }

  socket.on("deck:list", (ack) => respond(ack, listDecks));
  socket.on("room:create", (p, ack) => respond(ack, async () => enter(await rooms.create(String(p?.deckId)))));
  socket.on("room:join", (p, ack) =>
    respond(ack, async () => enter(await rooms.join(String(p?.code).trim().toUpperCase()))));
  socket.on("room:resume", (p, ack) =>
    respond(ack, () => enter({ code: String(p?.code), token: String(p?.token) })));
}
