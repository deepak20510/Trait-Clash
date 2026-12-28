# Card Duel

A two-player trait card game with swappable themes (Naruto and Game of Thrones to start).

## Run it
Needs Node.js 22.9 or newer.

    npm install
    npm run dev

Open http://localhost:5173 in two tabs. Create a game in one, join with the code in the other.

To use Redis: `docker compose up -d`, copy `.env.example` to `.env`, set
`REDIS_URL=redis://localhost:6379`, then restart.

## Check it

    npm test
    npm run typecheck

## Structure

    packages/shared/src/index.ts   types and socket messages used by both sides
    apps/server/src/
      config/        environment settings
      decks/         registry, plus one JSON file per theme in data/
      game/          pure rules, no network or database
      rooms/         room logic and storage (memory or Redis)
      socket/        one handler file per feature
      app.ts         wires everything together
      index.ts       starts the server
    apps/server/tests/
    apps/client/src/
      features/      one folder per screen or feature
      components/    reusable UI
      lib/           socket connection
      styles/

Dependencies point one way: socket -> rooms -> game.

## Where new things go

| Feature | What to do |
|---|---|
| New theme | Add a JSON file in `decks/data/` (even number of cards), restart, update the deck test |
| New rule | `game/engine.ts` and its test |
| Chat, rematch | Message types in `shared`, a handler in `socket/`, a folder in `client/features/` |
| Turn timer | New module in `server/src`, using `rooms/` |
| Accounts, history | New `server/src/users/` or `history/` folder, plus a database |
| Card images | `client/public/cards/<deck>/<card id>.webp`, shown in `CardView` |

## Not done yet
- Turn timer and handling for a player who never returns
- Rematch
- Rate limiting
- Production hosting. For more than one server, add the Socket.IO Redis adapter and sticky sessions.
