# Trait-Clash
Real-time two-player trait card game with swappable themes like Naruto and Game of Thrones. Built with TypeScript, React, Node.js, Socket.IO and Redis.

## Run it
Needs Node.js 22.9 or newer.

    npm install
    npm run dev

Open http://localhost:5173 and choose **Play vs bot**, or invite a friend with a room code.

## Features
- Power Moves, once per game each, on your turn: Double Down, Reverse and Scout
- A finishing move for each trait when a round wins the match
- Optional background music per deck, generated in the browser
- Play against a bot that sees only its own card
- Card flip, verdict pause and cards flying to the winner (respects reduced motion)
- A separate look for each deck, with original generated emblems
- Works on phones

## Check it

    npm test
    npm run typecheck

## Adding a theme
1. Add a deck file in `apps/server/src/decks/data/`.
2. Add a `[data-theme="<deck id>"]` block in `apps/client/src/styles/global.css`.
3. Optionally add an emblem style in `apps/client/src/components/CardArt.tsx`.
