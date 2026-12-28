// Loads every JSON file in ./data. To add a theme, drop in a new file.
import { readdirSync, readFileSync } from "node:fs";
import type { Deck, DeckSummary } from "@duel/shared";

const dir = new URL("./data/", import.meta.url);

export function validateDeck(deck: Deck): Deck {
  const fail = (why: string) => { throw new Error(`Deck "${deck.id}": ${why}`); };
  if (deck.cards.length < 2 || deck.cards.length % 2) fail("needs an even number of cards");
  if (new Set(deck.cards.map((c) => c.id)).size !== deck.cards.length) fail("duplicate card id");
  for (const card of deck.cards)
    for (const t of deck.traits)
      if (!Number.isFinite(card.stats[t.key])) fail(`${card.name} is missing "${t.key}"`);
  return deck;
}

const decks = new Map<string, Deck>(
  readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => validateDeck(JSON.parse(readFileSync(new URL(f, dir), "utf8"))))
    .map((d) => [d.id, d]),
);

export const getDeck = (id: string): Deck | undefined => decks.get(id);
export const listDecks = (): DeckSummary[] => [...decks.values()].map(({ id, name }) => ({ id, name }));
