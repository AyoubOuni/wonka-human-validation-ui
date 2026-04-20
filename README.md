<<<<<<< HEAD
# Wonka AI — Human Validation UI Generator (Tech task)

This repository is a **minimal end-to-end prototype** that generates a **human validation UI** from an **AI agent definition** (system prompt, prompt placeholders, tools, and a suggested output), using **Anthropic**.

## Architecture (high level)

```mermaid
flowchart LR
  FE[React UI] -->|GET /api/sample-agent| BE[Node/Express API]
  FE -->|POST /api/generate-ui| BE
  BE -->|Anthropic request| ANT[(Anthropic API)]
  BE -->|UI schema JSON| FE
```

## Data flow

1. Frontend fetches an example `agentDefinition` from `GET /api/sample-agent`.
2. User clicks **Generate Validation UI** and chooses a generator mode.
3. Backend transforms the `agentDefinition` into a **UI schema JSON** with:
   - **Input Information** (read-only): prompts + placeholders
   - **Actions performed by the assistant** (editable): tool parameters
   - **Suggested Reply** (editable): proposed response
4. Frontend renders sections + editable fields from that schema.

## Run locally

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173/`.

## Configuration

Set keys in `backend/.env` (never commit them):

- `ANTHROPIC_API_KEY=...`
- `ANTHROPIC_MODEL=claude-sonnet-4-6` (optional)

## Technical considerations (trade-offs)

- **Extensibility**: schema generation is isolated (`local` generator + optional LLM generators). You can add new sections, field types, or a second agent easily.
- **Reliability**: LLM modes automatically **fall back to deterministic `local`** on auth/quota failures or invalid JSON.
- **Security**: secrets live only in `.env`; `.gitignore` prevents accidental commits. UI marks inputs read-only by default.
- **Observability**: server logs failures and fallbacks; response codes are normalized (401/429).
- **Performance**: local mode is instant; LLM modes do one request per UI generation.

## Submission checklist

- **Architecture diagram**: included above (Mermaid).
- **Data flow**: described above.
- **Implementation**: `backend/server.js` + `frontend/src/*`.
- **UI screenshot**: run the app and take a screenshot after generating a UI (local mode works without keys).

=======
# wonka-human-validation-ui
End-to-end AI Human Validation UI Generator (React + Node.js + LLM) for transforming agent definitions into editable validation interfaces.
>>>>>>> 0e636fc1330308a9613f334ef7611bb28cdbe7cc
