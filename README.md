# CRS 1 multiplayer starter

This package contains a browser-based multiplayer prototype and a small Node.js WebSocket room server.

## Run the server locally
1. Install Node.js 18 or newer.
2. In this folder run: `npm install`
3. Run: `npm start`
4. The server listens on port 8080.

## Connect the game
- Open `index.html` in a browser.
- Enter a WebSocket URL in the server field.
- For local testing on the same computer use `ws://localhost:8080`.
- For friends on different networks, deploy `server.js` to a public Node.js host and use its secure WebSocket URL (`wss://...`).

## Important
This is a multiplayer starter/prototype, not a finished production game. The server must be deployed publicly for internet play. Use HTTPS hosting for the HTML page and WSS for the server in production. Do not collect real names, ages, or phone numbers for this prototype. Room state is in memory and resets when the server restarts.
