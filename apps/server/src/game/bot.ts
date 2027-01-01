// The computer opponent. It sees only its own card, never yours.
import type { Deck, Power, PowerMove, Seat } from "@duel/shared";

export const BOT_SEAT: Seat = 1;

/** Picks a trait, and a power when the odds clearly favour it. It never peeks. */
export function chooseMove(deck: Deck, cardId: string, powers: Power[]): { trait: string; power?: PowerMove } {
  const card = deck.cards.find((c) => c.id === cardId)!;
  const others = deck.cards.filter((c) => c.id !== cardId);
  // The share of other cards this one would beat on each trait.
  const best = (reverse: boolean) =>
    deck.traits
      .map((t) => {
        const mine = card.stats[t.key]!;
        const beaten = others.filter((c) => (reverse ? c.stats[t.key]! > mine : c.stats[t.key]! < mine));
        return { trait: t.key, odds: beaten.length / others.length };
      })
      .reduce((a, b) => (b.odds > a.odds ? b : a));

  const normal = best(false);
  const low = best(true);
  if (powers.includes("reverse") && low.odds > normal.odds + 0.2) return { trait: low.trait, power: "reverse" };
  if (powers.includes("double") && normal.odds >= 0.85) return { trait: normal.trait, power: "double" };
  return { trait: normal.trait };
}
