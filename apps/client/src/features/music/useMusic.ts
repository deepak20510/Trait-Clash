import { useEffect, useRef, useState } from "react";
import { startMusic } from "./engine.ts";
import { TRACKS } from "./tracks.ts";

const SAVED = "duel-music";
const read = () => {
  try { return localStorage.getItem(SAVED) === "on"; } catch { return false; }
};

/** Off until the player turns it on. `deckId` null means no game, so no music. */
export function useMusic(deckId: string | null, ducked: boolean) {
  const [on, setOn] = useState(read);
  const player = useRef<ReturnType<typeof startMusic> | null>(null);
  const track = deckId ? TRACKS[deckId] : undefined;

  useEffect(() => {
    if (!on || !track) return;
    player.current = startMusic(track);
    return () => {
      player.current?.stop();
      player.current = null;
    };
  }, [on, track]);

  useEffect(() => {
    player.current?.setVolume(ducked ? 0.12 : 0.5);
  }, [ducked, on, track]);

  const toggle = () => {
    try { localStorage.setItem(SAVED, on ? "off" : "on"); } catch { /* not saved */ }
    setOn(!on);
  };
  return { on, toggle, available: !!track };
}
