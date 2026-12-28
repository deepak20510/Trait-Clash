import { GameBoard } from "./features/game/GameBoard.tsx";
import { useGame } from "./features/game/useGame.ts";
import { Lobby } from "./features/lobby/Lobby.tsx";

export function App() {
  const game = useGame();
  return (
    <main>
      <h1>Card Duel</h1>
      {game.error && <p role="alert">{game.error}</p>}
      {game.view
        ? <GameBoard view={game.view} onPick={game.pick} onLeave={game.leave} />
        : <Lobby decks={game.decks} onCreate={game.create} onJoin={game.join} />}
    </main>
  );
}
