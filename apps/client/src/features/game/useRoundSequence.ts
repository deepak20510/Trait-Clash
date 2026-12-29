import type { GameView } from "@duel/shared";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** flip: cards turn over. verdict: pause on the result. collect: cards fly to the winner. */
export type Phase = "idle" | "flip" | "verdict" | "collect";

export const TIMING = { flip: 700, verdict: 1600, collect: 700 };

export function useRoundSequence(view: GameView) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [counts, setCounts] = useState({ you: view.yourCount, rival: view.opponentCount, pot: view.potCount });
  // Starting at the current round means a refresh does not replay the last one.
  const seen = useRef(view.round);
  const [shownRound, setShownRound] = useState(view.round);
  const timers = useRef<number[]>([]);

  useLayoutEffect(() => {
    const latest = { you: view.yourCount, rival: view.opponentCount, pot: view.potCount };
    if (view.round === seen.current) {
      if (phase === "idle") setCounts(latest);
      return;
    }
    const played = seen.current > 0; // round 0 means we were still waiting
    seen.current = view.round;
    setShownRound(view.round);
    timers.current.forEach(clearTimeout);
    if (!played || !view.lastRound) {
      setCounts(latest);
      setPhase("idle");
      return;
    }
    setPhase("flip");
    const at = (ms: number, run: () => void) => window.setTimeout(run, ms);
    timers.current = [
      at(TIMING.flip, () => setPhase("verdict")),
      at(TIMING.flip + TIMING.verdict, () => setPhase("collect")),
      at(TIMING.flip + TIMING.verdict + TIMING.collect, () => {
        setCounts(latest); // piles change only once the cards arrive
        setPhase("idle");
      }),
    ];
  }, [view, phase]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // `busy` covers the one render between a new view arriving and the flip starting.
  return { phase, counts, busy: phase !== "idle" || shownRound !== view.round };
}
