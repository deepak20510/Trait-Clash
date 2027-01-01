import assert from "node:assert/strict";
import test from "node:test";
import { getDeck } from "../src/decks/registry.ts";
import { chooseMove } from "../src/game/bot.ts";
import { MemoryRoomStore } from "../src/rooms/MemoryRoomStore.ts";
import { createRoomService } from "../src/rooms/roomService.ts";

test("bot picks its card's strongest trait in the deck", () => {
  assert.equal(chooseMove(getDeck("naruto")!, "shikamaru", []).trait, "intelligence");
  assert.equal(chooseMove(getDeck("got")!, "littlefinger", []).trait, "cunning");
  assert.deepEqual(chooseMove(getDeck("got")!, "littlefinger", ["double"]), { trait: "cunning", power: "double" });
});

test("bot game starts at once, cannot be joined, and ignores stale moves", async () => {
  const rooms = createRoomService(new MemoryRoomStore());
  const { code } = await rooms.create("naruto", true);
  assert.ok((await rooms.get(code))!.game);
  await assert.rejects(rooms.join(code), /full/);
  assert.equal(await rooms.botPick(code, 1), false); // it is the human's turn
});
