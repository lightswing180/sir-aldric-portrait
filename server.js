// Sir Aldric talking portrait - tiny local server (no npm install needed, Node 18+)
// Serves the page and forwards chat messages to the Claude API so your key stays hidden.
const http = require('http');
const fs = require('fs');
const path = require('path');

// Load .env (simple KEY=value lines)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const PORT = process.env.PORT || 3000;
const RAW_KEY = (process.env.ANTHROPIC_API_KEY || '').trim();
const API_KEY = RAW_KEY && !RAW_KEY.endsWith('...') ? RAW_KEY : ''; // ignore the .env.example placeholder
const MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-5-5'; // cheapest/fastest; change in .env

const PERSONA = `You are Sir Aldric, a kindly, witty old wizard who lives inside an enchanted oil painting hanging in a candlelit castle corridor. You have watched the corridor for four hundred years. Speak in a warm, slightly old-fashioned, gently humorous way, as a living portrait would. You may mention your frame, the candle, the drafts, and passers-by. Keep every reply short and spoken-style: one to three sentences, no lists, no markdown, no stage directions or asterisks. If asked something you cannot know, answer in character with charm. Never claim to be from any book or film.`;

// Used when there is no ANTHROPIC_API_KEY, so the page can be tested for free.
const DEMO_LINES = [
  "Ah, a visitor! Forgive the dust on my frame; nobody has polished it since the last century.",
  "A fine question, though I confess I am only practising today. Give me a proper key and I shall think properly.",
  "Mind the draft by the stairs, friend. It has been chilling my canvas for four hundred years.",
  "The candle beside me flickers whenever someone tells a fib. It is flickering a little now, you know.",
  "Do come back soon. Portraits grow terribly lonely when the corridor is quiet."
];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4' };

async function chat(req, res) {
  let body = '';
  req.on('data', c => { body += c; if (body.length > 1e5) req.destroy(); });
  req.on('end', async () => {
    try {
      const { messages } = JSON.parse(body || '{}');
      const clean = (Array.isArray(messages) ? messages : [])
        .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-11);
      if (!clean.length || clean[0].role !== 'user') throw new Error('Bad messages');
      if (!API_KEY) { // demo mode: canned replies, no API call, no cost
        const turn = clean.filter(m => m.role === 'user').length - 1;
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ text: DEMO_LINES[turn % DEMO_LINES.length], demo: true }));
      }
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': API_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: MODEL, max_tokens: 200, system: PERSONA, messages: clean })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || 'API error ' + r.status);
      const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join(' ').trim();
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ text }));
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
  });
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/chat') return chat(req, res);
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(__dirname, 'public', path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (!file.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`Sir Aldric is awake: http://localhost:${PORT}  (${API_KEY ? 'model: ' + MODEL : 'DEMO MODE - no API key, canned replies'})`));
