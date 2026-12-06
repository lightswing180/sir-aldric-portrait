# Sir Aldric talking portrait

Interactive "living portrait" (magical-painting style, original character): the user speaks, Claude answers in character, the answer is spoken aloud, and the painting switches from an idle video loop to a talking video loop while speaking.

## Structure
- `server.js` – plain Node http server, no dependencies. Serves `public/`, and `POST /api/chat` forwards `{messages}` to the Anthropic Messages API with the Sir Aldric persona as system prompt. Key and model come from `.env` (`ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, default `claude-haiku-5-5` to keep testing cheap).
- `public/index.html` – single-file page (HTML/CSS/JS). Web Speech API `SpeechRecognition` for input (Chrome/Edge only), `speechSynthesis` for output (free, robotic). Two stacked `<video>` elements; class `talking` on `#frame` crossfades to the talking loop.
- `public/media/` – `aldric_portrait.jpg`, `aldric_idle.mp4`, `aldric_talk.mp4` (5 s, 720x1280, made in Higgsfield).

## Rules
- Never put the API key in the browser code; it stays in `.env` (gitignored).
- Keep replies short (max_tokens 200) – they are spoken aloud.
- Don't use real Harry Potter characters, names or logos; Sir Aldric is an original character.

## Ideas for next steps
- Better voice: ElevenLabs or OpenAI TTS via a server endpoint.
- Stream the reply and start speaking sooner.
- Real lip-sync (e.g. a live avatar service) instead of the looping talk video.
- Deploy (e.g. Vercel) for the portfolio site.
