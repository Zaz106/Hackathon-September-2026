# Hackathon plan — "Empowering society with AI"

Sept 2026 university hackathon · 9:00–13:00 · 2-person team (backend: .NET, frontend: Next.js/React) · built on Claude Code + Cursor · base repo: [Hackathon-September-2026](https://github.com/Zaz106/Hackathon-September-2026)

---

## The concept

**Working name:** *Sizakala* ("help" — isiZulu-adjacent; naming is flexible)

An AI tool that decodes confusing official documents — municipal bills, Home Affairs letters, eviction notices, court summons, SARS letters — for people who struggle with dense English bureaucratic language, low literacy, or a first language that isn't English.

**User pastes/uploads a document → AI returns:**
1. A plain-language summary (what is this, why did I get it)
2. An urgency badge (red/amber/green — is there a deadline?)
3. A numbered action checklist (what to do, in what order)
4. The same output translated into isiZulu / Afrikaans / Sesotho
5. A "listen to this" audio button (accessibility for low-literacy users)
6. A "who to contact" card — hardcoded lookup of the right department/hotline for that document type

**Why it fits the brief:** grounded, sourced South African problem, not a vague pitch. In South Africa, 81% of grade 4 learners cannot read for meaning in any language (2024 Reading Panel report), and nearly 4 million adults — concentrated in North West, Eastern Cape and KwaZulu-Natal — were still functionally illiterate as of 2022. Combine that with 11 official languages and bureaucracy that communicates almost exclusively in dense English, and the problem is immediately legible to judges.

**Why it's buildable in 4 hours:** the "AI part" is one well-crafted prompt — no fine-tuning, no RAG, no vector DB. Low technical risk, high visual payoff: paste a scary letter → watch it get decoded, translated, and read aloud in seconds.

---

## Hour-by-hour plan (9:00–13:00)

**9:00–9:15 — Setup**
- Clone the repo, `docker compose up --build`, confirm both sides boot.
- Agree the API contract immediately: `POST /api/analyze` → `{ text, targetLanguage }` returns `{ summary, urgency, steps[], translatedSummary, translatedSteps[], contact }`.
- Cut two branches: `feature/api-analyze`, `feature/ui-analyzer`.

**9:15–9:45 — Parallel skeletons**
- Backend: stub the endpoint returning hardcoded mock JSON matching the contract (unblocks frontend immediately).
- Frontend: build the chat-style layout — message thread, input box, results card skeleton with placeholder data.

**9:45–10:30 — Real AI wiring**
- Backend: call the Gemini Flash API server-side with a system prompt that forces structured JSON output (summary, urgency, steps, translations for all target languages in one call). Highest-leverage 30 minutes of the day — get the prompt right here.
- Frontend: wire the real request/response, replace mocks.

**10:30–11:00 — Audio**
- Add ElevenLabs TTS for **English and Afrikaans only** (see API notes below on language coverage).
- "Listen" button plays the returned audio.

**11:00–11:30 — Multilingual toggle**
- Translation is just another field in the same prompt response — add language tabs (English / isiZulu / Afrikaans / Sesotho) that switch the card content instantly, client-side, no extra API call.
- isiZulu/Sesotho get text translation but no audio button (or a disabled "voice coming soon" state) — see risk note below.

**11:30–12:00 — Polish + demo safety net**
- Visual pass: urgency color-coding, clean cards, a strong one-line header stating the problem.
- Preload 2–3 realistic sample documents (municipal bill, eviction notice, Home Affairs letter) as one-click "try a sample" buttons. Never rely on typing live in front of judges.

**12:00–12:30 — Contact card**
- Hardcode a small lookup table: document type → relevant service (Home Affairs branch finder, municipal helpline, Legal Aid SA number). Makes the tool feel like it drives *action*, not just explanation.

**12:30–13:00 — Rehearse**
- 90-second demo script: problem (with the stat) → live demo on a sample doc → the audio/translation moment → impact framing. Practice twice, out loud, with a timer.

---

## Division of labor

- **Backend (.NET):** `/api/analyze` endpoint, Gemini API call + prompt engineering, JSON contract, contact lookup table, ElevenLabs TTS call.
- **Frontend (Next.js/React):** chat UI, results card component, language tabs, audio playback, sample documents, visual polish.

---

## API decisions

**AI model — Gemini Flash:** good choice. Free tier is workable for a live demo: roughly 10–15 requests/minute and several hundred to ~1,500 requests/day depending on the exact Flash variant, no billing account required, key issued instantly via Google AI Studio. Note: free-tier traffic can be used by Google to improve their models — use invented/sample documents while building and demoing, not real personal documents.

**Audio — ElevenLabs, with a real coverage gap:**
- English and Afrikaans: solid, confirmed support, high quality. 10k free characters/month covers a demo easily.
- isiZulu, Xhosa, Sesotho: **not covered** by ElevenLabs' main multilingual TTS model (their documented 29-language list doesn't include them). Their speech-*to*-text product does support these languages, but that's transcription, not generation — the opposite of what's needed here.
- **Decision:** ship voice for English/Afrikaans only. Keep text translation for isiZulu/Sesotho/Xhosa but skip or gray out the audio button for those — more credible than a broken/garbled audio demo live on stage.
- Test the Afrikaans output for ~10 minutes tonight before fully committing, since availability claims vary by source.

---

## Frontend layout

Chat feed, not a dashboard or canvas — fastest to build, and it's an interaction pattern judges already recognize instantly.

- **User's pasted document = a chat message bubble**, exactly like pasting text into ChatGPT. No separate upload flow.
- **AI's reply is never plain text — it's always a rich result card**, containing:
  - Urgency badge (top)
  - Plain-language summary
  - Language tabs (English / isiZulu / Afrikaans / Sesotho) — switch instantly, no re-query, since translations for all languages come back in one API response
  - "Listen" button (English/Afrikaans only)
  - Numbered action checklist
  - Contact card (department/hotline for that document type)
- **Input row:** textarea + send button, with "try a sample" pills always visible directly underneath for demo safety.

Component structure: one `ChatThread` component, one `DocumentAnalysisCard` component that renders straight from the backend's JSON — a couple of hours of Next.js work, not a design project.

---

## Framing the 2-person team

Say it upfront in five seconds, don't apologize for it: "it's just the two of us, so we scoped tight and shipped something that actually works end-to-end." A polished 2-person build that runs beats a 4-person build with three unfinished features — judges have seen that pattern before.

---

## Still open (worth deciding tonight)

- Final list of sample documents to preload (aim for 2–3, realistic-looking)
- Exact Gemini system prompt / JSON schema (draftable in advance — ask if you want this written out)
- Whether to test Afrikaans TTS output quality before committing to it live
