import type { DeckSummary, PowerMove, GameView, Reply, Session } from "@duel/shared";
import { useEffect, useState } from "react";
import { socket } from "../../lib/socket.ts";

// sessionStorage is per tab, so two tabs can be two players.
const SAVED = "duel-session";

export function useGame() {
  const [decks, setDecks] = useState<DeckSummary[]>([]);
  const [view, setView] = useState<GameView | null>(null);
  const [error, setError] = useState("");

  function handle<T>(reply: Reply<T>, onData: (data: T) => void) {
    setError(reply.ok ? "" : reply.error);
    if (reply.ok) onData(reply.data);
  }
  const save = (s: Session) => sessionStorage.setItem(SAVED, JSON.stringify(s));
  const leave = () => {
    sessionStorage.removeItem(SAVED);
    location.reload();
  };

  useEffect(() => {
    // Runs on first connect and after every reconnect.
    const onConnect = () => {
      socket.emit("deck:list", (r) => handle(r, setDecks));
      const saved = sessionStorage.getItem(SAVED);
      if (!saved) return;
      socket.emit("room:resume", JSON.parse(saved) as Session, (r) => {
        if (r.ok) return;
        sessionStorage.removeItem(SAVED);
        setView(null);
        setError(r.error);
      });
    };
    socket.on("connect", onConnect);
    socket.on("game:state", setView);
    if (socket.connected) onConnect();
    return () => {
      socket.off("connect", onConnect);
      socket.off("game:state", setView);
    };
  }, []);

  return {
    decks,
    view,
    error,
    leave,
    create: (deckId: string, vsBot: boolean) => socket.emit("room:create", { deckId, vsBot }, (r) => handle(r, save)),
    join: (code: string) => socket.emit("room:join", { code }, (r) => handle(r, save)),
    pick: (trait: string, power?: PowerMove) =>
      view && socket.emit("game:pick", { trait, round: view.round, power }, (r) => handle(r, () => {})),
    scout: (trait: string) =>
      view && socket.emit("game:scout", { trait, round: view.round }, (r) => handle(r, () => {})),
  };
}
