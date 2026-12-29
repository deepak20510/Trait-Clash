import type { Card, Trait } from "@duel/shared";
import { motion } from "motion/react";
import { CardArt } from "./CardArt.tsx";

interface Props {
  theme: string;
  card: Card | null; // null = hidden
  traits: Trait[];
  highlight?: string;
  outcome?: "won" | "lost" | "tie";
  onPick?: (trait: string) => void;
}

/** A two-sided card. Passing a card turns it face up. */
export function CardView({ theme, card, traits, highlight, outcome, onPick }: Props) {
  return (
    <div className={`card ${outcome ?? ""}`}>
      <motion.div className="flipper" initial={{ rotateY: 180 }} animate={{ rotateY: card ? 0 : 180 }}
        transition={{ duration: 0.55, ease: [0.3, 0.7, 0.2, 1] }}>
        <div className="face front">
          {card && (
            <>
              <h3>{card.name}</h3>
              <CardArt id={card.id} theme={theme} />
              {traits.map((t) => (
                <button key={t.key} disabled={!onPick} className={highlight === t.key ? "picked" : ""}
                  onClick={() => onPick?.(t.key)}>
                  <span>{t.label}</span>
                  <strong>{card.stats[t.key]}</strong>
                </button>
              ))}
            </>
          )}
        </div>
        <div className="face back" aria-hidden="true">
          <CardArt id={`${theme}-back`} theme={theme} />
        </div>
      </motion.div>
    </div>
  );
}
