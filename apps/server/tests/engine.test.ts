import assert from "node:assert/strict";
import test from "node:test";
import { getDeck, listDecks } from "../src/decks/registry.ts";
import { createGame, playRound, scout, type GameState } from "../src/game/engine.ts";

const deck = getDeck("naruto")!;
const state = (a: string, b: string): GameState => ({
  hands: [[a, "gaara"], [b, "guy"]], pot: [], turn: 0, round: 1, powers: [["double", "reverse", "scout"], ["double", "reverse", "scout"]], scout: null, winner: null, lastRound: null,
});

test("both starter decks load", () => {
  assert.deepEqual(listDecks().map((d) => d.id).sort(), ["got", "naruto"]);
});

test("deals the whole deck evenly", () => {
  const g = createGame(deck);
  assert.equal(g.hands[0].length, g.hands[1].length);
  assert.equal(new Set(g.hands.flat()).size, deck.cards.length);
});

test("higher trait takes both cards and picks next", () => {
  const next = playRound(state("sasuke", "naruto"), deck, 0, "chakra"); // 90 vs 99
  assert.deepEqual(next.hands[1], ["guy", "sasuke", "naruto"]);
  assert.equal(next.turn, 1);
});

test("a tie goes to the pot", () => {
  const tied = structuredClone(deck);
  tied.cards.find((c) => c.id === "sasuke")!.stats.chakra = 99;
  const next = playRound(state("sasuke", "naruto"), tied, 0, "chakra");
  assert.equal(next.pot.length, 2);
  assert.equal(next.turn, 0);
});

test("rejects out-of-turn and unknown traits", () => {
  assert.throws(() => playRound(state("sasuke", "naruto"), deck, 1, "chakra"), /turn/);
  assert.throws(() => playRound(state("sasuke", "naruto"), deck, 0, "wealth"), /trait/);
});

test("reverse lets the lower value win, once", () => {
  const next = playRound(state("sasuke", "naruto"), deck, 0, "chakra", "reverse"); // 90 vs 99
  assert.equal(next.lastRound!.winner, 0);
  assert.throws(() => playRound(next, deck, 0, "chakra", "reverse"), /already used/);
});

test("double down moves one extra card from the loser, whoever picked", () => {
  const won = playRound(state("sasuke", "naruto"), deck, 0, "speed", "double"); // 92 vs 88
  assert.equal(won.hands[0].length, 4);
  assert.equal(won.winner, 0); // the rival has no cards left
  const lost = playRound(state("sasuke", "naruto"), deck, 0, "chakra", "double");
  assert.equal(lost.hands[1].length, 4);
});

test("scout keeps the turn and can be used once", () => {
  const peeked = scout(state("sasuke", "naruto"), deck, 0, "speed");
  assert.equal(peeked.round, 1);
  assert.equal(peeked.turn, 0);
  assert.throws(() => scout(peeked, deck, 0, "chakra"), /already used/);
  assert.equal(playRound(peeked, deck, 0, "speed").scout, null);
});
