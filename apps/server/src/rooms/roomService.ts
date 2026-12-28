// Room use cases. Knows the rules and the store, but nothing about sockets.
import { randomInt, randomUUID } from "node:crypto";
import type { GameView, Seat, Session } from "@duel/shared";
import { getDeck } from "../decks/registry.ts";
import { createGame, playRound } from "../game/engine.ts";
import type { Room, RoomStore } from "./RoomStore.ts";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

export function createRoomService(store: RoomStore) {
  return {
    async create(deckId: string): Promise<Session> {
      if (!getDeck(deckId)) throw new Error("Unknown deck");
      const token = randomUUID();
      let code = newCode();
      while (!(await store.create({ code, deckId, tokens: [token], game: null }))) code = newCode();
      return { code, token };
    },

    async join(code: string): Promise<Session> {
      const token = randomUUID();
      await store.update(code, (room) => {
        if (room.tokens.length >= 2) throw new Error("Room is full");
        return { ...room, tokens: [...room.tokens, token], game: createGame(getDeck(room.deckId)!) };
      });
      return { code, token };
    },

    async seatOf({ code, token }: Session): Promise<Seat> {
      const seat = (await store.get(code))?.tokens.indexOf(token) ?? -1;
      if (seat < 0) throw new Error("Session expired");
      return seat as Seat;
    },

    async pick(code: string, seat: Seat, trait: string, round: number) {
      await store.update(code, (room) => {
        if (!room.game) throw new Error("Waiting for an opponent");
        // Rejects double clicks and retried messages.
        if (room.game.round !== round) throw new Error("That round is already over");
        return { ...room, game: playRound(room.game, getDeck(room.deckId)!, seat, trait) };
      });
    },

    get: (code: string) => store.get(code),
  };
}

export function viewFor(room: Room, seat: Seat): GameView {
  const deck = getDeck(room.deckId)!;
  const game = room.game;
  const mine = game?.hands[seat] ?? [];
  return {
    code: room.code,
    status: !game ? "waiting" : game.winner === null ? "playing" : "finished",
    seat,
    deckName: deck.name,
    traits: deck.traits,
    round: game?.round ?? 0,
    turn: game?.turn ?? 0,
    yourCard: deck.cards.find((c) => c.id === mine[0]) ?? null,
    yourCount: mine.length,
    opponentCount: game?.hands[seat === 0 ? 1 : 0].length ?? 0,
    potCount: game?.pot.length ?? 0,
    lastRound: game?.lastRound ?? null,
    winner: game?.winner ?? null,
  };
}
