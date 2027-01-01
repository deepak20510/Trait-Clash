// Pure game rules: no sockets, no Redis. New rules go here, with tests.
import type { Deck, Power, PowerMove, RoundResult, Seat } from "@duel/shared";

export const MAX_ROUNDS = 50;

export interface GameState {
  hands: [string[], string[]]; // card ids, top card first
  pot: string[];
  turn: Seat;
  round: number;
  powers: [Power[], Power[]];
  scout: { seat: Seat; trait: string } | null; // cleared after the round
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

const allPowers = (): Power[] => ["double", "reverse", "scout"];

export function createGame(deck: Deck, random = Math.random): GameState {
  const ids = shuffle(deck.cards.map((c) => c.id), random);
  const half = ids.length / 2;
  return { hands: [ids.slice(0, half), ids.slice(half)], pot: [], turn: 0, round: 1, powers: [allPowers(), allPowers()], scout: null, winner: null, lastRound: null };
}

function checkMove(state: GameState, deck: Deck, seat: Seat, trait: string) {
  if (state.winner !== null) throw new Error("The game is over");
  if (seat !== state.turn) throw new Error("Not your turn");
  if (!deck.traits.some((t) => t.key === trait)) throw new Error("Unknown trait");
}

function spend(state: GameState, seat: Seat, power: Power): GameState["powers"] {
  if (!state.powers[seat].includes(power)) throw new Error("You already used that power");
  const powers: GameState["powers"] = [state.powers[0], state.powers[1]];
  powers[seat] = powers[seat].filter((p) => p !== power);
  return powers;
}

/** Reveals one trait of the rival's card. Does not end the turn. */
export function scout(state: GameState, deck: Deck, seat: Seat, trait: string): GameState {
  checkMove(state, deck, seat, trait);
  return { ...state, powers: spend(state, seat, "scout"), scout: { seat, trait } };
}

export function playRound(state: GameState, deck: Deck, seat: Seat, trait: string, power?: PowerMove): GameState {
  checkMove(state, deck, seat, trait);
  if (power && power !== "double" && power !== "reverse") throw new Error("Unknown power");
  const powers = power ? spend(state, seat, power) : state.powers;

  const [a, ...restA] = state.hands[0];
  const [b, ...restB] = state.hands[1];
  const find = (id: string) => deck.cards.find((c) => c.id === id)!;
  const cards: RoundResult["cards"] = [find(a!), find(b!)];
  const diff = (cards[0].stats[trait]! - cards[1].stats[trait]!) * (power === "reverse" ? -1 : 1);
  const roundWinner: Seat | null = diff > 0 ? 0 : diff < 0 ? 1 : null;

  const hands: GameState["hands"] = [restA, restB];
  let pot = [...state.pot, a!, b!];
  if (roundWinner !== null) {
    hands[roundWinner].push(...pot);
    pot = [];
  }
  // Double Down: the loser also hands over their next card, if they have one.
  if (power === "double" && roundWinner !== null) {
    const extra = hands[roundWinner === 0 ? 1 : 0].shift();
    if (extra) hands[roundWinner].push(extra);
  }

  let winner: GameState["winner"] = null;
  const [x, y] = [hands[0].length, hands[1].length];
  if (!x || !y || state.round >= MAX_ROUNDS) winner = x > y ? 0 : y > x ? 1 : "draw";

  return {
    hands,
    pot,
    turn: roundWinner ?? state.turn, // the winner picks next; a tie keeps the turn
    round: state.round + 1,
    powers,
    scout: null,
    winner,
    lastRound: { trait, cards, winner: roundWinner, power: power ?? null },
  };
}
