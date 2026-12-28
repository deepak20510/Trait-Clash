import { createClient, WatchError } from "redis";
import type { Room, RoomStore } from "./RoomStore.ts";

const TTL_SECONDS = 60 * 60 * 2; // idle rooms expire
const key = (code: string) => `room:${code}`;

export async function createRedisRoomStore(url: string): Promise<RoomStore> {
  const client = createClient({ url });
  client.on("error", (e) => console.error("Redis:", e.message));
  await client.connect();
  const pool = client.createPool(); // WATCH needs its own connection
  pool.on("error", (e) => console.error("Redis:", e.message));
  await pool.connect();

  return {
    async create(room) {
      const result = await client.set(key(room.code), JSON.stringify(room), {
        condition: "NX",
        expiration: { type: "EX", value: TTL_SECONDS },
      });
      return result === "OK";
    },
    async get(code) {
      const raw = await client.get(key(code));
      return raw ? (JSON.parse(String(raw)) as Room) : null;
    },
    async update(code, change) {
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          return await pool.execute(async (conn) => {
            await conn.watch(key(code));
            try {
              const raw = await conn.get(key(code));
              if (!raw) throw new Error("Room not found");
              const next = change(JSON.parse(String(raw)) as Room);
              await conn.multi()
                .set(key(code), JSON.stringify(next), { expiration: { type: "EX", value: TTL_SECONDS } })
                .exec();
              return next;
            } finally {
              await conn.unwatch();
            }
          });
        } catch (e) {
          if (!(e instanceof WatchError)) throw e;
        }
      }
      throw new Error("Room is busy, try again");
    },
    async close() {
      await pool.close();
      await client.close();
    },
  };
}
