// Types used by BOTH server and client. Change a message here and
// TypeScript shows every place that needs updating.

export type Seat = 0 | 1;

/** double: stake one extra card. reverse: lowest wins. */
export type PowerMove = "double" | "reverse";
export type Power = PowerMove | "scout"; // each usable once per match

export interface Scouted { trait: string; value: number }

export interface Trait { key: string; label: string }
export interface Card { id: string; name: string; stats: Record<string, number> }
export interface Deck { id: string; name: string; traits: Trait[]; cards: Card[] }
export interface DeckSummary { id: string; name: string }

export interface RoundResult {
  trait: string;
  cards: [Card, Card]; // indexed by seat
  winner: Seat | null; // null = tie
  power: PowerMove | null;
}

/** What ONE player is allowed to see. Never includes the opponent's hidden cards. */
export interface GameView {
  code: string;
  status: "waiting" | "playing" | "finished";
  seat: Seat;
  deckId: string;
  deckName: string;
  vsBot: boolean;
  traits: Trait[];
  round: number;
  turn: Seat;
  yourCard: Card | null;
  yourCount: number;
  opponentCount: number;
  potCount: number;
  yourPowers: Power[]; // still unused
  opponentPowers: Power[];
  scouted: Scouted | null; // one trait of the rival's current card
  lastRound: RoundResult | null;
  winner: Seat | "draw" | null;
}

export interface Session { code: string; token: string }

export type Reply<T> = { ok: true; data: T } | { ok: false; error: string };
type Ack<T> = (reply: Reply<T>) => void;

export interface ClientEvents {
  "deck:list": (ack: Ack<DeckSummary[]>) => void;
  "room:create": (payload: { deckId: string; vsBot?: boolean }, ack: Ack<Session>) => void;
  "room:join": (payload: { code: string }, ack: Ack<Session>) => void;
  "room:resume": (payload: Session, ack: Ack<Session>) => void;
  "game:pick": (payload: { trait: string; round: number; power?: PowerMove }, ack: Ack<null>) => void;
  "game:scout": (payload: { trait: string; round: number }, ack: Ack<null>) => void;
}

export interface ServerEvents {
  "game:state": (view: GameView) => void;
}
