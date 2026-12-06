# Sir Aldric – talking portrait

A living wizard painting you talk to with your voice. He thinks with Claude and answers out loud, and the painting animates while he speaks. Ask him how to put on compression socks and the painting turns into an illustrated step-by-step guide while he explains.

Sir Aldric is an original character.

## Two versions

### 1. Claude version (`artifact/aldric.html`)

Runs inside Claude as an Artifact. No API key needed: replies use the viewer's own Claude account (fastest model tier), the mic uses Claude dictation, and he speaks in a Claude voice. The media files are published alongside it from `public/media/`.

- Voice and pace pickers ("Slow, elderly" by default) and a **Hear him** sample button.
- **Demo plates:** topics in the `DEMOS` list (first: compression socks) show drawn steps in the frame, in step with his explanation. Add a topic by adding a `{id, title, match, steps}` entry.

### 2. Local version (`server.js` + `public/`)

A tiny Node server that forwards messages to the Claude API so your key stays hidden. Uses the browser's own speech recognition and voice.

1. Install Node.js 18 or newer (nodejs.org).
2. Copy `.env.example` to `.env` and paste your Claude API key (from console.anthropic.com, pay-per-use). Default model: `claude-haiku-5-5`, the cheapest.
3. In this folder run: `node server.js`
4. Open http://localhost:3000 in **Chrome or Edge** (needed for the microphone).
5. Tap the gold mic, speak, tap again. Or type in the box.

Without a key the server runs in **demo mode** with a few canned replies, so you can test the page for free.

## Files

- `artifact/aldric.html` – the Claude version.
- `public/index.html` – the local page: listening, voice, video switching.
- `server.js` – serves the page and forwards messages to the Claude API. No npm install needed.
- `public/media/` – portrait image, idle loop and talking loop (made in Higgsfield).

Never commit `.env`: it holds your API key and is listed in `.gitignore`.
