// The computer opponent. It sees only its own card, never yours.
import type { Deck, Seat } from "@duel/shared";

export const BOT_SEAT: Seat = 1;

/** Picks the trait where this card beats the largest share of the deck. */
export function chooseTrait(deck: Deck, cardId: string): string {
  const card = deck.cards.find((c) => c.id === cardId)!;
  const beats = (key: string) => deck.cards.filter((c) => c.stats[key]! < card.stats[key]!).length;
  return deck.traits.reduce((best, t) => (beats(t.key) > beats(best.key) ? t : best)).key;
}
