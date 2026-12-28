import type { ClientEvents, ServerEvents } from "@duel/shared";
import { io, type Socket } from "socket.io-client";

// Empty in development (Vite proxies). Set VITE_SERVER_URL when hosted separately.
export const socket: Socket<ServerEvents, ClientEvents> = io(import.meta.env.VITE_SERVER_URL || undefined);
