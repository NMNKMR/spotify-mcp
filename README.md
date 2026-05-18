# Spotify MCP

> Control Spotify from your IDE chat — *"play some lo-fi"*, *"skip this"*, *"what's playing?"* — without ever touching your phone or alt-tabbing.

A [Model Context Protocol](https://modelcontextprotocol.io) server that exposes Spotify playback as tools your AI coding agent can call. Works with Claude Code, Claude Desktop, Cursor, VS Code, and any other MCP-compatible client.

---

## Contents

- [Overview](#overview)
- [Tools](#tools)
- [Setup](#setup)
  - [1. Spotify Premium](#1-spotify-premium)
  - [2. Create a Spotify app](#2-create-a-spotify-app)
  - [3. Clone & install](#3-clone--install)
  - [4. Configure environment](#4-configure-environment)
  - [5. Get a refresh token](#5-get-a-refresh-token-one-time)
  - [6. Build](#6-build)
- [Connect your MCP client](#connect-your-mcp-client)
  - [VS Code](#vs-code)
  - [Claude Code](#claude-code)
  - [Claude Desktop](#claude-desktop)
  - [Cursor](#cursor)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Overview

**What** — An MCP server that wraps the Spotify Web API. Your AI agent gets 11 tools (`play_song`, `pause_playback`, `add_to_queue`, etc.) and can drive playback through natural-language requests.

**Why** — Reaching for your phone or alt-tabbing to Spotify breaks flow when you're deep in code. If you already live in a chat-driven editor, controlling music should work the same way as everything else: by asking.

**How** — The server doesn't play audio itself. It sends Spotify Connect commands over HTTP to whichever device you already have Spotify open on (phone, desktop app, browser tab). The agent talks to this server over stdio; the server talks to Spotify.

---

## Tools

| Tool | What it does |
| --- | --- |
| `play_song` | Search for a track and play it |
| `pause_playback` | Pause the current track |
| `resume_playback` | Resume paused playback |
| `next_track` | Skip to the next track |
| `previous_track` | Go to the previous track |
| `set_volume` | Set volume (0–100) |
| `seek` | Seek to a position (ms) in the current track |
| `toggle_shuffle` | Enable / disable shuffle |
| `set_repeat_mode` | `off` / `track` / `context` |
| `get_current_playback` | What's playing right now |
| `add_to_queue` | Search for a track and queue it |

---

## Setup

### 1. Spotify Premium

Spotify's Web API only allows playback control for **Premium** accounts. Free accounts will hit `403` on play/pause/skip calls.

### 2. Create a Spotify app

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create app**.
3. Fill in:
   - **App name** — anything (e.g. `spotify-mcp`)
   - **Redirect URI** — `http://127.0.0.1:8888/callback`
     > ⚠️ Must be `127.0.0.1`, not `localhost`. Spotify rejects `localhost` for new apps.
   - **APIs / SDKs** — check **Web API**
4. Save, then copy your **Client ID** and **Client Secret** from the app's settings page.

### 3. Clone & install

```bash
git clone https://github.com/NMNKMR/spotify-mcp.git
cd spotify-mcp
npm install
```

### 4. Configure environment

```bash
cp .env.example .env
```

Open `.env` and paste in your credentials:

```env
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
SPOTIFY_REDIRECT_URI=http://127.0.0.1:8888/callback
SPOTIFY_REFRESH_TOKEN=
```

Leave `SPOTIFY_REFRESH_TOKEN` empty for now — the next step fills it in.

### 5. Get a refresh token (one-time)

```bash
npm run auth
```

Open <http://127.0.0.1:8888/login> in your browser, click **Agree** to authorize, then check your terminal — your refresh token will be printed there.

Paste it into `.env`:

```env
SPOTIFY_REFRESH_TOKEN=AQ...
```

Stop the auth server (`Ctrl+C`). The refresh token is long-lived — you only do this once.

### 6. Build

```bash
npm run build
```

This compiles `src/` → `dist/`. The MCP entry point is now `dist/index.js`.

---

## Connect your MCP client

Every client needs two things: the **absolute path** to `dist/index.js`, and a **working directory** pointing at the project root (so `.env` is found). On Windows, use forward slashes (`C:/Creativity/spotify-mcp`) or escaped backslashes (`C:\\Creativity\\spotify-mcp`) inside JSON.

### VS Code

Create `.vscode/mcp.json` in your workspace:

```json
{
  "servers": {
    "spotify": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/spotify-mcp/dist/index.js"],
      "cwd": "/absolute/path/to/spotify-mcp"
    }
  }
}
```

### Claude Code

```bash
claude mcp add spotify -- node /absolute/path/to/spotify-mcp/dist/index.js
```

Then open `~/.claude.json` and add a `"cwd"` field to the new `spotify` entry pointing at the project root.

### Claude Desktop

Edit `claude_desktop_config.json`:
- **macOS** — `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows** — `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "spotify": {
      "command": "node",
      "args": ["/absolute/path/to/spotify-mcp/dist/index.js"],
      "cwd": "/absolute/path/to/spotify-mcp"
    }
  }
}
```

### Cursor

Settings → **MCP** → **Add Server**, or edit `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "spotify": {
      "command": "node",
      "args": ["/absolute/path/to/spotify-mcp/dist/index.js"],
      "cwd": "/absolute/path/to/spotify-mcp"
    }
  }
}
```

Restart your client and try: *"What's playing on Spotify?"*

---

## Troubleshooting

- **"No active Spotify device"** — Open Spotify on at least one device (phone, desktop, browser) before sending commands. This server doesn't play audio; it remote-controls a device that's already running.
- **`403 Forbidden`** — Your account isn't Premium.
- **`Module not found`** — Your MCP client can't find `dist/index.js`. Double-check the absolute path and that you ran `npm run build`.
- **`401 Unauthorized`** — Refresh token has been revoked. Re-run `npm run auth` and update `.env`.
- **Commands work in terminal but not in client** — Almost always a `cwd` problem; `.env` isn't being loaded. Make sure the `"cwd"` field in your MCP config points at the project root.

---

## License

MIT
