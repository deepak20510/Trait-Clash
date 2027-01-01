import type { Power } from "@duel/shared";

export const POWERS: { id: Power; name: string; hint: string }[] = [
  { id: "double", name: "Double Down", hint: "Win one extra card, or lose one extra. Now pick a trait." },
  { id: "reverse", name: "Reverse", hint: "Lowest number wins. Now pick a trait." },
  { id: "scout", name: "Scout", hint: "Pick a trait to see the rival's number." },
];

interface Props {
  available: Power[];
  armed: Power | null;
  enabled: boolean; // only on your turn
  onArm: (power: Power | null) => void;
}

export function PowerBar({ available, armed, enabled, onArm }: Props) {
  return (
    <div className="powers">
      <div role="group" aria-label="Power moves">
        {POWERS.map((p) => {
          const used = !available.includes(p.id);
          return (
            <button key={p.id} disabled={used || !enabled} aria-pressed={armed === p.id}
              className={used ? "used" : ""} onClick={() => onArm(armed === p.id ? null : p.id)}>
              {p.name}
            </button>
          );
        })}
      </div>
      <p>{POWERS.find((p) => p.id === armed)?.hint ?? "Each power works once per game."}</p>
    </div>
  );
}
