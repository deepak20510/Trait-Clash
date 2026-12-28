import type { GameView } from "@duel/shared";
import { CardView } from "../../components/CardView.tsx";

interface Props {
  view: GameView;
  onPick: (trait: string) => void;
  onLeave: () => void;
}

export function GameBoard({ view, onPick, onLeave }: Props) {
  const { lastRound, seat, traits } = view;
  const other = seat === 0 ? 1 : 0;
  const myTurn = view.status === "playing" && view.turn === seat;

  if (view.status === "waiting")
    return (
      <section>
        <p>Share this code with your friend: <strong>{view.code}</strong></p>
        <button onClick={onLeave}>Leave</button>
      </section>
    );

  return (
    <section>
      <p>{view.deckName} · Round {view.round} · You {view.yourCount} · Rival {view.opponentCount} · Pot {view.potCount}</p>

      {view.status === "finished" ? (
        <h2>{view.winner === "draw" ? "Draw" : view.winner === seat ? "You win!" : "You lose"}</h2>
      ) : (
        <h2>{myTurn ? "Your turn: pick a trait" : "Rival is choosing..."}</h2>
      )}

      {view.status === "playing" && view.yourCard && (
        <CardView card={view.yourCard} traits={traits} onPick={myTurn ? onPick : undefined} />
      )}

      {lastRound && (
        <>
          <h3>Last round: {lastRound.winner === null ? "tie" : lastRound.winner === seat ? "you won" : "rival won"}</h3>
          <div className="row">
            <CardView card={lastRound.cards[seat]} traits={traits} highlight={lastRound.trait} />
            <CardView card={lastRound.cards[other]} traits={traits} highlight={lastRound.trait} />
          </div>
        </>
      )}
      <button onClick={onLeave}>Leave</button>
    </section>
  );
}
