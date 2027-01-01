import { MotionConfig } from "motion/react";
import { useState } from "react";
import { useMusic } from "./features/music/useMusic.ts";
import { GameBoard } from "./features/game/GameBoard.tsx";
import { useGame } from "./features/game/useGame.ts";
import { Lobby } from "./features/lobby/Lobby.tsx";

export function App() {
  const game = useGame();
  const [finishing, setFinishing] = useState(false);
  const music = useMusic(game.view?.deckId ?? null, finishing);
  return (
    <MotionConfig reducedMotion="user">
      <div className="table" data-theme={game.view?.deckId ?? "lobby"}>
        <main>
          {music.available && (
            <button className="music" aria-pressed={music.on} onClick={music.toggle}>
              Music {music.on ? "on" : "off"}
            </button>
          )}
          {game.error && <p role="alert">{game.error}</p>}
          {game.view
            ? <GameBoard key={game.view.code} view={game.view} onPick={game.pick} onScout={game.scout} onLeave={game.leave} onFinisher={setFinishing} />
            : <Lobby decks={game.decks} onCreate={game.create} onJoin={game.join} />}
        </main>
      </div>
    </MotionConfig>
  );
}
