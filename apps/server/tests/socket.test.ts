import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { io } from "socket.io-client";
import type { GameView } from "@duel/shared";
import { createApp } from "../src/app.ts";
import { MemoryRoomStore } from "../src/rooms/MemoryRoomStore.ts";
import { createRedisRoomStore } from "../src/rooms/RedisRoomStore.ts";

// Set TEST_REDIS_URL to run the same flow against Redis.
const url = process.env.TEST_REDIS_URL;

test("two players create, join and play; duplicate pick is rejected", async () => {
  const store = url ? await createRedisRoomStore(url) : new MemoryRoomStore();
  const app = createApp(store, "*");
  await new Promise<void>((r) => app.http.listen(0, r));
  const address = `http://localhost:${(app.http.address() as AddressInfo).port}`;
  const [a, b] = [io(address), io(address)];
  const views: GameView[] = [];
  a.on("game:state", (v) => (views[0] = v));
  b.on("game:state", (v) => (views[1] = v));

  try {
    const made = await a.emitWithAck("room:create", { deckId: "got" });
    assert.ok(made.ok);
    assert.ok((await b.emitWithAck("room:join", { code: made.data.code })).ok);

    assert.ok((await a.emitWithAck("game:scout", { trait: "wealth", round: 1 })).ok);
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(views[0]!.scouted!.trait, "wealth");
    assert.equal(views[1]!.scouted, null); // the rival never receives it

    const pick = { trait: "combat", round: 1 };
    const [first, second] = await Promise.all([
      a.emitWithAck("game:pick", pick),
      a.emitWithAck("game:pick", pick),
    ]);
    assert.equal([first, second].filter((r) => r.ok).length, 1);
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(views[0]!.round, 2);
    assert.equal(views[0]!.yourCount, views[1]!.opponentCount);
  } finally {
    a.close();
    b.close();
    await app.io.close();
    await store.close();
  }
});
