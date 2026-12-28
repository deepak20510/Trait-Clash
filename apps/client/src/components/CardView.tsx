import type { Card, Trait } from "@duel/shared";

interface Props {
  card: Card;
  traits: Trait[];
  highlight?: string;
  onPick?: (trait: string) => void;
}

export function CardView({ card, traits, highlight, onPick }: Props) {
  return (
    <article className="card">
      <h3>{card.name}</h3>
      {traits.map((t) => (
        <button key={t.key} disabled={!onPick} className={highlight === t.key ? "picked" : ""}
          onClick={() => onPick?.(t.key)}>
          <span>{t.label}</span>
          <strong>{card.stats[t.key]}</strong>
        </button>
      ))}
    </article>
  );
}
