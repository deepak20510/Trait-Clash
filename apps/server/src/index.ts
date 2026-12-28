import { createApp } from "./app.ts";
import { env } from "./config/env.ts";
import { MemoryRoomStore } from "./rooms/MemoryRoomStore.ts";
import { createRedisRoomStore } from "./rooms/RedisRoomStore.ts";

const store = env.redisUrl ? await createRedisRoomStore(env.redisUrl) : new MemoryRoomStore();
const { http } = createApp(store, env.clientOrigin);

http.listen(env.port, () =>
  console.log(`Server on :${env.port} (${env.redisUrl ? "Redis" : "in-memory"} store)`));
