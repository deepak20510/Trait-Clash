import type { GameView } from "@duel/shared";
import { AnimatePresence, motion } from "motion/react";
import { CardView } from "../../components/CardView.tsx";
import { Pile } from "./Pile.tsx";
import { useRoundSequence } from "./useRoundSequence.ts";

interface Props {
  view: GameView;
  onPick: (trait: string) => void;
  onLeave: () => void;
}

export function GameBoard({ view, onPick, onLeave }: Props) {
  const { phase, counts, busy } = useRoundSequence(view);
  const { lastRound, seat, traits, deckId } = view;
  const other = seat === 0 ? 1 : 0;
  const rival = view.vsBot ? "Bot" : "Rival";

  if (view.status === "waiting")
    return (
      <section className="waiting">
        <h2>Waiting for your friend</h2>
        <p>Share this code:</p>
        <p className="code">{view.code}</p>
        <button onClick={onLeave}>Leave game</button>
      </section>
    );

  const shown = busy ? lastRound : null; // the round being replayed
  const over = view.status === "finished" && !busy;
  const myTurn = view.status === "playing" && view.turn === seat && !busy;
  const revealed = phase === "verdict" || phase === "collect";
  const result = !shown ? undefined : shown.winner === null ? "tie" : shown.winner === seat ? "you" : "rival";
  const trait = traits.find((t) => t.key === shown?.trait)?.label;

  const headline = over
    ? view.winner === "draw" ? "It's a draw" : view.winner === seat ? "You win" : `${rival} wins`
    : revealed && result
      ? result === "tie" ? "Tie. Cards go to the pot" : result === "you" ? "You take the cards" : `${rival} takes the cards`
      : shown ? `${trait}!`
      : myTurn ? "Your turn. Pick a trait" : `${rival} is choosing`;

  // Where each card flies: rival pile is above left, yours below left, the pot in the middle.
  const flight = phase !== "collect" ? { x: 0, y: 0, scale: 1, opacity: 1 }
    : { x: 0, y: result === "you" ? 360 : result === "rival" ? -360 : 0, scale: 0.2, opacity: 0 };
  const outcome = (mine: boolean) =>
    !revealed ? undefined : result === "tie" ? "tie" : (result === "you") === mine ? "won" : "lost";

  return (
    <section className="board">
      <header>
        <span>{view.deckName}, round {busy || over ? view.round - 1 : view.round}</span>
        <button onClick={onLeave}>Leave game</button>
      </header>

      <Pile label={`${rival}'s cards`} count={counts.rival} />
      <h2 aria-live="polite">{headline}</h2>

      {over ? (
        <motion.button className="again" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} onClick={onLeave}>
          Play another game
        </motion.button>
      ) : (
        <div className="arena">
          {(["you", "rival"] as const).map((side) => {
            const mine = side === "you";
            const card = shown ? shown.cards[mine ? seat : other] : mine ? view.yourCard : null;
            return (
              <div className="slot" key={side}>
                <span>{mine ? "You" : rival}</span>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div key={shown ? view.round - 1 : view.round}
                    initial={{ y: -16, opacity: 0 }} animate={flight} exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, delay: phase === "collect" && !mine ? 0.08 : 0 }}>
                    <CardView theme={deckId} card={card} traits={traits} highlight={shown?.trait}
                      outcome={outcome(mine)} onPick={mine && myTurn ? onPick : undefined} />
                  </motion.div>
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      <footer>
        <Pile label="Your cards" count={counts.you} />
        {counts.pot > 0 && <Pile label="Pot" count={counts.pot} />}
      </footer>
    </section>
  );
}
