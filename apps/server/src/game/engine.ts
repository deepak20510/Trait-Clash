// Pure game rules: no sockets, no Redis. New rules go here, with tests.
import type { Deck, RoundResult, Seat } from "@duel/shared";

export const MAX_ROUNDS = 50;

export interface GameState {
  hands: [string[], string[]]; // card ids, top card first
  pot: string[];
  turn: Seat;
  round: number;
  winner: Seat | "draw" | null;
  lastRound: RoundResult | null;
}

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function createGame(deck: Deck, random = Math.random): GameState {
  const ids = shuffle(deck.cards.map((c) => c.id), random);
  const half = ids.length / 2;
  return { hands: [ids.slice(0, half), ids.slice(half)], pot: [], turn: 0, round: 1, winner: null, lastRound: null };
}

export function playRound(state: GameState, deck: Deck, seat: Seat, trait: string): GameState {
  if (state.winner !== null) throw new Error("The game is over");
  if (seat !== state.turn) throw new Error("Not your turn");
  if (!deck.traits.some((t) => t.key === trait)) throw new Error("Unknown trait");

  const [a, ...restA] = state.hands[0];
  const [b, ...restB] = state.hands[1];
  const find = (id: string) => deck.cards.find((c) => c.id === id)!;
  const cards: RoundResult["cards"] = [find(a!), find(b!)];
  const diff = cards[0].stats[trait]! - cards[1].stats[trait]!;
  const roundWinner: Seat | null = diff > 0 ? 0 : diff < 0 ? 1 : null;

  const hands: GameState["hands"] = [restA, restB];
  let pot = [...state.pot, a!, b!];
  if (roundWinner !== null) {
    hands[roundWinner].push(...pot);
    pot = [];
  }

  let winner: GameState["winner"] = null;
  const [x, y] = [hands[0].length, hands[1].length];
  if (!x || !y || state.round >= MAX_ROUNDS) winner = x > y ? 0 : y > x ? 1 : "draw";

  return {
    hands,
    pot,
    turn: roundWinner ?? state.turn, // the winner picks next; a tie keeps the turn
    round: state.round + 1,
    winner,
    lastRound: { trait, cards, winner: roundWinner },
  };
}
