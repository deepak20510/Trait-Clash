import { MotionConfig } from "motion/react";
import { GameBoard } from "./features/game/GameBoard.tsx";
import { useGame } from "./features/game/useGame.ts";
import { Lobby } from "./features/lobby/Lobby.tsx";

export function App() {
  const game = useGame();
  return (
    <MotionConfig reducedMotion="user">
      <div className="table" data-theme={game.view?.deckId ?? "lobby"}>
        <main>
          {game.error && <p role="alert">{game.error}</p>}
          {game.view
            ? <GameBoard key={game.view.code} view={game.view} onPick={game.pick} onLeave={game.leave} />
            : <Lobby decks={game.decks} onCreate={game.create} onJoin={game.join} />}
        </main>
      </div>
    </MotionConfig>
  );
}
