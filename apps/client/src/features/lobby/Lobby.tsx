import type { DeckSummary } from "@duel/shared";
import { useState } from "react";

interface Props {
  decks: DeckSummary[];
  onCreate: (deckId: string) => void;
  onJoin: (code: string) => void;
}

export function Lobby({ decks, onCreate, onJoin }: Props) {
  const [code, setCode] = useState("");
  return (
    <section>
      <h2>Start a game</h2>
      {decks.map((d) => <button key={d.id} onClick={() => onCreate(d.id)}>{d.name}</button>)}
      <h2>Join a friend</h2>
      <form onSubmit={(e) => { e.preventDefault(); onJoin(code); }}>
        <input aria-label="Room code" placeholder="Room code" value={code} maxLength={6}
          onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button disabled={code.length !== 6}>Join</button>
      </form>
    </section>
  );
}
