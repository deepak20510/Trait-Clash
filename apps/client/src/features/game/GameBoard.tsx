import type { GameView, Power, PowerMove } from "@duel/shared";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Finisher } from "../finisher/Finisher.tsx";
import { CardView } from "../../components/CardView.tsx";
import { Pile } from "./Pile.tsx";
import { POWERS, PowerBar } from "./PowerBar.tsx";
import { useRoundSequence } from "./useRoundSequence.ts";

interface Props {
  view: GameView;
  onPick: (trait: string, power?: PowerMove) => void;
  onScout: (trait: string) => void;
  onLeave: () => void;
  onFinisher: (playing: boolean) => void;
}

export function GameBoard({ view, onPick, onScout, onLeave, onFinisher }: Props) {
  const { phase, counts, busy } = useRoundSequence(view);
  const { lastRound, seat, traits, deckId } = view;
  const other = seat === 0 ? 1 : 0;
  // Remembering the round means an armed power never carries into a later one.
  const [selected, setSelected] = useState<{ power: Power; round: number } | null>(null);
  const armed = selected?.round === view.round && view.yourPowers.includes(selected.power) ? selected.power : null;
  const rival = view.vsBot ? "Bot" : "Rival";

  // Set only when the last round is seen live, so a refresh does not replay it.
  const [finisher, setFinisher] = useState<"none" | "due" | "done">("none");
  const final = view.status === "finished" ? lastRound : null;
  // A finishing blow: the round winner also emptied the loser's hand.
  const knockout = !!final && final.winner !== null && final.winner === view.winner
    && (view.yourCount === 0 || view.opponentCount === 0);
  useEffect(() => {
    if (busy && knockout) setFinisher((f) => (f === "none" ? "due" : f));
  }, [busy, knockout]);
  const finishing = finisher === "due" && !busy;
  useEffect(() => {
    onFinisher(finishing);
    return () => onFinisher(false);
  }, [finishing, onFinisher]);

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
  const label = (key?: string) => traits.find((t) => t.key === key)?.label;
  const trait = label(shown?.trait);
  const played = POWERS.find((p) => p.id === shown?.power)?.name;
  const call = !played ? `${trait}!`
    : shown?.power === "reverse" ? `${played}! Lowest ${trait} wins` : `${played} on ${trait}!`;

  const headline = over
    ? view.winner === "draw" ? "It's a draw" : view.winner === seat ? "You win" : `${rival} wins`
    : revealed && result
      ? result === "tie" ? "Tie. Cards go to the pot" : result === "you" ? "You take the cards" : `${rival} takes the cards`
      : shown ? call
      : myTurn ? "Your turn. Pick a trait" : `${rival} is choosing`;

  const choose = (key: string) => {
    if (armed === "scout") onScout(key);
    else onPick(key, armed ?? undefined);
    setSelected(null);
  };

  // Where each card flies: rival pile is above left, yours below left, the pot in the middle.
  const flight = phase !== "collect" ? { x: 0, y: 0, scale: 1, opacity: 1 }
    : { x: 0, y: result === "you" ? 360 : result === "rival" ? -360 : 0, scale: 0.2, opacity: 0 };
  const outcome = (mine: boolean) =>
    !revealed ? undefined : result === "tie" ? "tie" : (result === "you") === mine ? "won" : "lost";

  return (
    <section className="board">
      {finishing && final && final.winner !== null && (
        <Finisher theme={deckId} power={final.power}
          winner={final.cards[final.winner]} loser={final.cards[final.winner === 0 ? 1 : 0]}
          trait={traits.find((t) => t.key === final.trait)!}
          title={final.winner === seat ? "You win" : `${rival} wins`}
          onDone={() => setFinisher("done")} />
      )}
      <header>
        <span>{view.deckName}, round {busy || over ? view.round - 1 : view.round}</span>
        <button onClick={onLeave}>Leave game</button>
      </header>

      <Pile label={`${rival}'s cards`} count={counts.rival} />
      <small>
        {rival} has: {POWERS.filter((p) => view.opponentPowers.includes(p.id)).map((p) => p.name).join(", ") || "no powers left"}
      </small>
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
                {!mine && !busy && view.scouted && (
                  <motion.p className="scouted" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    Scouted {label(view.scouted.trait)}: <strong>{view.scouted.value}</strong>
                  </motion.p>
                )}
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div key={shown ? view.round - 1 : view.round}
                    initial={{ y: -16, opacity: 0 }} animate={flight} exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, delay: phase === "collect" && !mine ? 0.08 : 0 }}>
                    <CardView theme={deckId} card={card} traits={traits} highlight={shown?.trait}
                      outcome={outcome(mine)} onPick={mine && myTurn ? choose : undefined} />
                  </motion.div>
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {!over && (
        <PowerBar available={view.yourPowers} armed={armed} enabled={myTurn}
          onArm={(power) => setSelected(power && { power, round: view.round })} />
      )}

      <footer>
        <Pile label="Your cards" count={counts.you} />
        {counts.pot > 0 && <Pile label="Pot" count={counts.pot} />}
      </footer>
    </section>
  );
}
