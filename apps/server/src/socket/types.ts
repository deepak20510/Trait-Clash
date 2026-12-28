import type { Server, Socket } from "socket.io";
import type { ClientEvents, Reply, Seat, ServerEvents } from "@duel/shared";

export interface SocketData { code?: string; seat?: Seat }
export type IoServer = Server<ClientEvents, ServerEvents, Record<string, never>, SocketData>;
export type IoSocket = Socket<ClientEvents, ServerEvents, Record<string, never>, SocketData>;

/** Turns thrown errors into an error reply, so a bad message can't crash the server. */
export async function respond<T>(ack: unknown, work: () => Promise<T> | T) {
  if (typeof ack !== "function") return;
  const send = ack as (reply: Reply<T>) => void;
  try {
    send({ ok: true, data: await work() });
  } catch (e) {
    send({ ok: false, error: e instanceof Error ? e.message : "Something went wrong" });
  }
}
