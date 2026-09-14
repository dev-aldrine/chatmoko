# ChatMoko ⚡ (Anonymous Random Video, Voice & Text Chat)

An Omegle/Chatkool-inspired random matching chat platform built with **Node.js, Express, Socket.io, React, Tailwind CSS, and WebRTC (P2P)**.

Styled according to the **Neo-brutalist** design system ([Design.md](file:///d:/chatmoko/Design.md)).

---

## ⚡ Features

- **No Account Needed**: Instant pairing with zero registration or credentials.
- **Random & Interest-Based Matchmaking**: Pair randomly or match with people who share common `#tags`.
- **Peer-to-Peer (P2P) Voice Chat**: Crystal-clear WebRTC audio stream with live voice visualizer and mute toggles.
- **Image & Photo Sharing**: Instant drag/upload image previews and sending.
- **Fast Skip**: Double-tap `ESC` to instantly find another stranger.
- **Neo-Brutalist UI/UX**: Thick 4px borders, hard solid black shadows, Space Grotesk typography, sticker badges, and mechanical press animations.
- **Mobile Friendly**: Designed mobile-first with touch-friendly action buttons.
- **Vitest Testing**: Full automated test suites across both client and server.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# Install root, server and client dependencies
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Start Development Servers
Run both backend (port `5000`) and frontend (port `5173`) concurrently:
```bash
npm run dev
```

Or run them in separate terminals:
- Backend: `npm run dev:server` (or `cd server && npm run dev`)
- Frontend: `npm run dev:client` (or `cd client && npm run dev`)

Open your browser at `http://localhost:5173`.

---

## 🧪 Running Tests
Run unit tests across client and server with **Vitest**:
```bash
npm test
```
Or run individually:
- Client tests: `cd client && npm test`
- Server tests: `cd server && npm test`
