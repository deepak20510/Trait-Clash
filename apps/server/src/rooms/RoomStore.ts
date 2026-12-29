import type { GameState } from "../game/engine.ts";

export interface Room {
  code: string;
  deckId: string;
  bot?: boolean; // seat 1 is played by the server
  tokens: string[]; // secret per seat, used to reconnect
  game: GameState | null; // null while waiting for player 2
}

/** Swap storage (memory, Redis, ...) without touching game or socket code. */
export interface RoomStore {
  /** Returns false if the code is already taken. */
  create(room: Room): Promise<boolean>;
  get(code: string): Promise<Room | null>;
  /** Atomic read-change-write. `change` may run again if someone else wrote first. */
  update(code: string, change: (room: Room) => Room): Promise<Room>;
  close(): Promise<void>;
}
