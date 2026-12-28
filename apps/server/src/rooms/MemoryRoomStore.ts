import type { Room, RoomStore } from "./RoomStore.ts";

/** For local development and tests. Rooms are lost on restart. */
export class MemoryRoomStore implements RoomStore {
  private rooms = new Map<string, Room>();

  async create(room: Room) {
    if (this.rooms.has(room.code)) return false;
    this.rooms.set(room.code, structuredClone(room));
    return true;
  }
  async get(code: string) {
    const room = this.rooms.get(code);
    return room ? structuredClone(room) : null;
  }
  // No await between read and write, so this is atomic in one Node process.
  async update(code: string, change: (room: Room) => Room) {
    const room = this.rooms.get(code);
    if (!room) throw new Error("Room not found");
    const next = change(structuredClone(room));
    this.rooms.set(code, next);
    return structuredClone(next);
  }
  async close() {}
}
