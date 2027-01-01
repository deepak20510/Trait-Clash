// Room use cases. Knows the rules and the store, but nothing about sockets.
import { randomInt, randomUUID } from "node:crypto";
import type { GameView, PowerMove, Seat, Session } from "@duel/shared";
import { getDeck } from "../decks/registry.ts";
import { createGame, playRound, scout } from "../game/engine.ts";
import { BOT_SEAT, chooseMove } from "../game/bot.ts";
import type { Room, RoomStore } from "./RoomStore.ts";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

/** Rejects double clicks and retried messages from an earlier round. */
function current(room: Room, round: number) {
  if (!room.game) throw new Error("Waiting for an opponent");
  if (room.game.round !== round) throw new Error("That round is already over");
  return { game: room.game, deck: getDeck(room.deckId)! };
}

export function createRoomService(store: RoomStore) {
  return {
    async create(deckId: string, bot = false): Promise<Session> {
      const deck = getDeck(deckId);
      if (!deck) throw new Error("Unknown deck");
      const token = randomUUID();
      let code = newCode();
      const game = bot ? createGame(deck) : null;
      while (!(await store.create({ code, deckId, bot, tokens: [token], game }))) code = newCode();
      return { code, token };
    },

    async join(code: string): Promise<Session> {
      const token = randomUUID();
      await store.update(code, (room) => {
        if (room.bot || room.tokens.length >= 2) throw new Error("Room is full");
        return { ...room, tokens: [...room.tokens, token], game: createGame(getDeck(room.deckId)!) };
      });
      return { code, token };
    },

    async seatOf({ code, token }: Session): Promise<Seat> {
      const seat = (await store.get(code))?.tokens.indexOf(token) ?? -1;
      if (seat < 0) throw new Error("Session expired");
      return seat as Seat;
    },

    async pick(code: string, seat: Seat, trait: string, round: number, power?: PowerMove) {
      await store.update(code, (room) => {
        const { game, deck } = current(room, round);
        return { ...room, game: playRound(game, deck, seat, trait, power) };
      });
    },

    async scout(code: string, seat: Seat, trait: string, round: number) {
      await store.update(code, (room) => {
        const { game, deck } = current(room, round);
        return { ...room, game: scout(game, deck, seat, trait) };
      });
    },

    /** Plays the bot's turn. Does nothing if `round` is stale or it is not the bot's turn. */
    async botPick(code: string, round: number): Promise<boolean> {
      let moved = false;
      await store.update(code, (room) => {
        const { game } = room;
        moved = !!room.bot && !!game && game.winner === null && game.turn === BOT_SEAT && game.round === round;
        if (!moved) return room;
        const deck = getDeck(room.deckId)!;
        const move = chooseMove(deck, game!.hands[BOT_SEAT][0]!, game!.powers[BOT_SEAT]);
        return { ...room, game: playRound(game!, deck, BOT_SEAT, move.trait, move.power) };
      });
      return moved;
    },

    get: (code: string) => store.get(code),
  };
}

export function viewFor(room: Room, seat: Seat): GameView {
  const deck = getDeck(room.deckId)!;
  const game = room.game;
  const mine = game?.hands[seat] ?? [];
  const other = seat === 0 ? 1 : 0;
  // Only the player who scouted receives the rival's value.
  const peek = game?.scout?.seat === seat ? game.scout.trait : null;
  const theirs = deck.cards.find((c) => c.id === game?.hands[other][0]);
  return {
    code: room.code,
    status: !game ? "waiting" : game.winner === null ? "playing" : "finished",
    seat,
    deckId: deck.id,
    deckName: deck.name,
    vsBot: !!room.bot,
    traits: deck.traits,
    round: game?.round ?? 0,
    turn: game?.turn ?? 0,
    yourCard: deck.cards.find((c) => c.id === mine[0]) ?? null,
    yourCount: mine.length,
    opponentCount: game?.hands[other].length ?? 0,
    potCount: game?.pot.length ?? 0,
    yourPowers: game?.powers[seat] ?? [],
    opponentPowers: game?.powers[other] ?? [],
    scouted: peek && theirs ? { trait: peek, value: theirs.stats[peek]! } : null,
    lastRound: game?.lastRound ?? null,
    winner: game?.winner ?? null,
  };
}
