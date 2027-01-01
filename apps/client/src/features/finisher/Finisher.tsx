import type { Card, PowerMove } from "@duel/shared";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { CardArt } from "../../components/CardArt.tsx";
import { IMPACT, TraitEffect } from "./effects.tsx";

export const FINISHER_MS = 4200;

export interface FinisherProps {
  theme: string;
  winner: Card;
  loser: Card;
  trait: { key: string; label: string };
  power: PowerMove | null;
  title: string; // "You win"
  onDone: () => void;
}

export function Finisher({ theme, winner, loser, trait, power, title, onDone }: FinisherProps) {
  const still = useReducedMotion();
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), FINISHER_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && done.current();
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      removeEventListener("keydown", onKey);
    };
  }, []);

  const appear = (delay: number) => ({
    initial: still ? { opacity: 0 } : { opacity: 0, scale: 1.8 },
    animate: { opacity: 1, scale: 1 },
    transition: { delay: still ? 0 : delay, type: "spring" as const, stiffness: 260, damping: 20 },
  });

  return (
    <motion.div className="finisher" role="dialog" aria-modal="true" aria-label="Winning move"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* The whole stage shakes once at the moment of impact. */}
      <motion.div className="stage" animate={still ? {} : { x: [0, -12, 10, -6, 3, 0], y: [0, 6, -5, 3, 0, 0] }}
        transition={{ delay: IMPACT, duration: 0.45 }}>
        {!still && <TraitEffect trait={trait.key} />}
        {!still && (
          <motion.div className="flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.75, 0] }}
            transition={{ delay: IMPACT, duration: 0.3 }} />
        )}
        <motion.div className="victor" {...appear(IMPACT + 0.7)}>
          <CardArt id={winner.id} theme={theme} />
          <h2>{winner.name}</h2>
          <p>
            {power === "reverse" ? "Lowest wins: " : ""}{trait.label}{" "}
            <strong>{winner.stats[trait.key]}</strong> to {loser.stats[trait.key]}
          </p>
          <p className="title">{title}</p>
        </motion.div>
      </motion.div>
      <button autoFocus onClick={onDone}>Skip</button>
    </motion.div>
  );
}
