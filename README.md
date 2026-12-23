# Shopping List App

A simple shopping list web application with an Express.js backend and a dark-themed frontend for tracking items, quantities, prices (in PKR), bought status, and a shopping budget.

## What Is Inside

- `shopping-list-server/` — Full-stack Express server version:
  - `server.js` — Express server serving static files and REST endpoints (`/api/items` and `/api/summary`).
  - `public/` — Frontend files (`index.html`, `style.css`, `script.js`) connected to the server API.
  - `data/items.json` — Local JSON storage for shopping list items.
  - `test-api.js` — Script to test the API endpoints (`npm run test-api`).
  - `package.json` — Node dependencies and npm scripts.
- `index.html`, `style.css`, `script.js` — Standalone browser-only (`localStorage`) version of the shopping list.
- `AGENTS.md` & `.gitignore` — Project workflow rules and Git ignore rules.

## How to Run

1. Open a terminal and move into the server folder:
   ```bash
   cd shopping-list-server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000 in your browser.
