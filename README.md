# ⚡ Cyberpunk Neon Board

A local-first, real-time multiplayer neon blackboard built with React, TypeScript, Konva, Yjs, and PartyKit — zero login required.

## ✨ Features
- **Zero-Friction Multiplayer:** Open the public lobby or generate a private room link (`?room=...`) to collaborate in real time.
- **Neon Glow Canvas:** Freehand drawing, draggable & editable sticky notes, eraser, and custom cyberpunk color palette on a pitch-black dot-grid.
- **Local-First & Offline Ready:** Powered by **Yjs (CRDTs)** and **IndexedDB** so boards persist across refreshes. Edits made offline are saved locally and sync automatically when the connection returns.
- **Scoped Undo & Live Cursors:** Undo (`Ctrl/Cmd + Z`) reverts only your own edits without disrupting collaborators, while live pointers show active users.

## 🛠 Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **2D Canvas:** Konva (`react-konva`)
- **CRDT & Sync:** Yjs, `y-indexeddb`, `y-partyserver`
- **Real-Time Backend:** Cloudflare Workers + Durable Objects (WebSockets, SQLite-backed snapshot persistence) via `partyserver`

## 🚀 Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the Cloudflare Worker server (Terminal 1):**
   ```bash
   npm run partykit:dev
   ```

3. **Configure environment & start Vite (Terminal 2):**
   ```bash
   echo "VITE_PARTYKIT_HOST=localhost:8787" > .env.local
   npm run dev
   ```
   The `.env.local` file is optional. Without it, the app runs in local-only mode and the header shows an amber "Local only" dot. Vite reads env files at startup, so restart `npm run dev` after creating or changing it.

## 🌐 Deploy

1. **Log in to Cloudflare (once):**
   ```bash
   npx wrangler login
   ```

2. **Deploy the Worker:**
   ```bash
   npm run partykit:deploy
   ```
   The `name` in `wrangler.jsonc` becomes part of the URL. If it is taken on your account, change it and deploy again. The command prints the `*.workers.dev` host.

3. **Point the frontend at the deployed host:** set `VITE_PARTYKIT_HOST` to that host (without `https://`) in your build environment, then build:
   ```bash
   VITE_PARTYKIT_HOST=cyberpunk-neon-board.your-subdomain.workers.dev npm run build
   ```
   Host the `dist/` folder on any static host.
