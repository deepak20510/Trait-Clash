// Development only: /?finisher=cunning&deck=got replays one effect, handy for tuning and GIFs.
import { useState } from "react";
import { Finisher } from "./Finisher.tsx";

export function FinisherPreview({ trait, deck }: { trait: string; deck: string }) {
  const [run, setRun] = useState(0);
  const label = trait.charAt(0).toUpperCase() + trait.slice(1);
  return (
    <div className="table" data-theme={deck}>
      <Finisher key={run} theme={deck} trait={{ key: trait, label }} power={null} title="You win"
        winner={{ id: "preview", name: "Your card", stats: { [trait]: 96 } }}
        loser={{ id: "other", name: "Rival card", stats: { [trait]: 45 } }}
        onDone={() => setRun(run + 1)} />
    </div>
  );
}
