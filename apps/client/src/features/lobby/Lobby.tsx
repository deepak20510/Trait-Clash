import type { DeckSummary } from "@duel/shared";
import { useState } from "react";
import { CardArt } from "../../components/CardArt.tsx";

interface Props {
  decks: DeckSummary[];
  onCreate: (deckId: string, vsBot: boolean) => void;
  onJoin: (code: string) => void;
}

export function Lobby({ decks, onCreate, onJoin }: Props) {
  const [code, setCode] = useState("");
  return (
    <section className="lobby">
      <h1>Trait Clash</h1>
      <p>Pick your card's strongest trait. Higher number takes both cards.</p>

      <div className="decks">
        {decks.map((d) => (
          <article key={d.id} className="deck" data-theme={d.id}>
            <CardArt id={`${d.id}-back`} theme={d.id} />
            <h2>{d.name}</h2>
            <button className="primary" onClick={() => onCreate(d.id, true)}>Play vs bot</button>
            <button onClick={() => onCreate(d.id, false)}>Invite a friend</button>
          </article>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onJoin(code); }}>
        <label htmlFor="code">Have a room code?</label>
        <input id="code" value={code} maxLength={6} autoComplete="off"
          onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button disabled={code.length !== 6}>Join game</button>
      </form>
    </section>
  );
}
