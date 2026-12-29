import type { Session } from "@duel/shared";
import { listDecks } from "../decks/registry.ts";
import { viewFor, type createRoomService } from "../rooms/roomService.ts";
import { BOT_SEAT } from "../game/bot.ts";
import { respond, type IoServer, type IoSocket } from "./types.ts";

type Rooms = ReturnType<typeof createRoomService>;

// Long enough for the client to finish showing the previous round.
const BOT_DELAY_MS = Number(process.env.BOT_DELAY_MS ?? 4200);
const pending = new Set<string>(); // one timer per room and round

function scheduleBot(io: IoServer, rooms: Rooms, code: string, round: number) {
  const id = `${code}:${round}`;
  if (pending.has(id)) return;
  pending.add(id);
  setTimeout(async () => {
    pending.delete(id);
    try {
      if (await rooms.botPick(code, round)) await broadcast(io, rooms, code);
    } catch (e) {
      console.error("Bot move failed:", e instanceof Error ? e.message : e);
    }
  }, BOT_DELAY_MS).unref();
}

export async function broadcast(io: IoServer, rooms: Rooms, code: string) {
  const room = await rooms.get(code);
  if (!room) return;
  for (const s of await io.in(code).fetchSockets()) s.emit("game:state", viewFor(room, s.data.seat!));
  const { game } = room;
  if (room.bot && game && game.winner === null && game.turn === BOT_SEAT) scheduleBot(io, rooms, code, game.round);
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
  socket.on("room:create", (p, ack) => respond(ack, async () => enter(await rooms.create(String(p?.deckId), p?.vsBot === true))));
  socket.on("room:join", (p, ack) =>
    respond(ack, async () => enter(await rooms.join(String(p?.code).trim().toUpperCase()))));
  socket.on("room:resume", (p, ack) =>
    respond(ack, () => enter({ code: String(p?.code), token: String(p?.token) })));
}
