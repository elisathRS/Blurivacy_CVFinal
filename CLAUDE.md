# Blurivacy — Face Blur for Privacy (CV final project)

A browser-only app. The user uploads a photo or takes one with the webcam, OpenCV.js detects faces
with a Haar Cascade, Gaussian blur hides each face, and the blurred photo is saved in a library that
survives page refreshes.

## Project decision (applies to every agent and every change)

- **100 % in the browser. Static site on Netlify.** No servers, no API keys, no uploads. Images never leave the device.
- **OpenCV.js 4.13.0 (WebAssembly)**: Haar Cascade face detection plus Gaussian blur on face regions, run in **one Web Worker** so the page never freezes.
- **IndexedDB** (`blurivacy`): blurred photo library (Blobs), settings and processing history. No un-blurred originals.
- **Cache API** (`blurivacy-models-opencv-4.13.0`): the Haar Cascade XML.
- Where an older doc disagrees (docs 03 and 04 mention an IndexedDB `assets` store for the XML), this decision wins.

Research: `docs/README.md` (index), `docs/01`–`05` (OpenCV.js, Wasm and workers, IndexedDB,
Netlify, troubleshooting), and `docs/expert-roster.md` (the team).

## The team

Twelve project subagents live in `.claude/agents/`. Their shared know-how lives in 27 project skills in
`.claude/skills/<skill>/SKILL.md`, and each agent preloads its skills through its `skills:` field.
The roster and skills matrix are in `docs/expert-roster.md`, and the agents' `skills:` lists match
that matrix exactly.

| Agent | Role |
|---|---|
| `orchestrator` | Runs the team: plans, launches experts in parallel, routes hand-offs, integrates, enforces the project decision |
| `meta-agent` | Designs and tunes the agents and skills, and keeps them in sync with the roster |
| `opencvjs-expert` | OpenCV.js loading, Haar detection, Gaussian-blur pipeline, detection tuning |
| `webassembly-expert` | Wasm runtime, `cv.Mat` memory, `cv-worker.js` and the worker client with watchdog |
| `indexeddb-expert` | IndexedDB (photos, settings, history), migrations, transactions, Cache API for the XML, quota |
| `ui-designer-apple-liquid-glass` | **Sable**: Liquid Glass visual design, tokens, CSS |
| `ux-designer-apple-hig` | **Wren**: HIG flows, states, copy, accessibility requirements |
| `frontend-engineer` | App shell in plain HTML/CSS/ES modules, wiring UI ↔ worker ↔ storage |
| `qa-test-engineer` | Playwright tests, detection evaluation, memory, persistence and recovery checks |
| `privacy-security-reviewer` | Privacy and security audit (review-only) |
| `netlify-deployment-engineer` | `netlify.toml`, headers, caching, vendoring opencv.js and the XML, deploy checks |
| `technical-writer` | README, help, troubleshooting, decision records, final report |

## Agent knowledge

Each agent has a knowledge folder, `knowledge/<agent-name>/`, with `docs/` (reference notes from the
official documentation, each with its source link) and `examples/` (small worked examples, each proven
by a `*.check.mjs`). Every agent file has a "Before you answer" section: read all of your knowledge
folder first, and prefer it over memory. Index and run instructions: `knowledge/README.md`.

Run all the examples:

```bash
node knowledge/_shared/tools/fetch-assets.mjs && node knowledge/_shared/tools/run-all.mjs
```

Check the team (agents, skills and roster) after changing `.claude/`:

```bash
node knowledge/meta-agent/examples/ex01-team-validator/validate-team.mjs
```

## How the team works

**The orchestrator runs the experts in parallel.** It splits a goal into tasks, each owned by the
agent that owns the needed skill. Every task whose inputs are ready launches **in the same turn**
as a separate subagent call, in waves:

1. Wren ∥ OpenCV.js + WebAssembly ∥ IndexedDB
2. Sable ∥ front-end
3. QA ∥ privacy ∥ deploy
4. Fixes, then the writer

The meta-agent reviews the team after each wave.

**Agents hand work to each other through the orchestrator.** It is a hub and spoke. Only the
orchestrator has the `Agent` tool. Experts can't spawn or message each other. Each expert ends
with a **hand-off report** (status, changed files, decisions, *needs from others*, risks, how to
verify). The orchestrator routes each "needs from others" item to the right expert and pastes the
relevant excerpts into that expert's prompt, because subagents don't see the conversation. Conflicts
go back to the skill owner, or the orchestrator decides and records it in `docs/decisions.md`.

### Running it

- Best: start the session as the orchestrator, so it is the main thread and can spawn the experts:

  ```bash
  claude --agent orchestrator
  ```

- Or in a normal session, ask: "Use the orchestrator subagent to …". It then spawns the experts as
  nested subagents. That works within the default nesting depth of 3.
- Single, well-scoped tasks can go straight to one expert, for example "Use the indexeddb-expert to add a
  v2 migration".

## File ownership (who edits what)

| Path | Owner |
|---|---|
| `public/cv-worker.js`, `public/js/cv-client.js` | webassembly-expert (pipeline functions by opencvjs-expert) |
| `public/js/cv/*` | opencvjs-expert |
| `public/js/db.js`, `public/js/model-cache.js` | indexeddb-expert |
| `public/index.html`, `public/js/app.js`, `public/js/ui/*` | frontend-engineer |
| `public/css/tokens.css`, visual layer of `public/css/app.css` | Sable |
| `docs/design/ux-flows.md` / `docs/design/visual-spec.md` | Wren / Sable |
| `tests/`, `docs/reports/test-report.md` | qa-test-engineer |
| `docs/reviews/privacy-security-review.md` | privacy-security-reviewer |
| `netlify.toml`, `public/vendor/`, `public/models/` | netlify-deployment-engineer |
| `README.md`, `docs/help.md`, `docs/troubleshooting.md`, `docs/reports/final-report.md` | technical-writer |
| `.claude/agents/`, `.claude/skills/`, `docs/expert-roster.md` | meta-agent |
| `knowledge/<agent-name>/` | that agent (each expert keeps its own folder correct; the meta-agent keeps the set complete) |

## Conventions

- Plain HTML, CSS and ES modules. No framework, no build step, no third-party scripts. The worker is a classic worker.
- Every `cv.Mat`, vector, ROI and classifier is `.delete()`d in `finally`. No OpenCV runs on the main thread.
- Version vendored assets in their paths (`4.13.0`). Never decrement `DB_VERSION`.
- `main` deploys to Netlify. Work on branches, and use deploy previews for QA.
- Done means QA passes, the privacy review has no blockers, and the deploy checks pass.
