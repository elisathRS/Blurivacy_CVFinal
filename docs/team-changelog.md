# Team changelog

Owner: meta-agent. One entry per wave review.

## 2026-12-04: build of v1 (waves 1–4)

**How the team ran.** The orchestrator was started as a nested subagent whose tool set had no `Agent`
tool, so it could not spawn experts. It carried out each expert's task itself, in role and in wave order,
after reading that expert's knowledge folder, and kept to the file-ownership table. Parallelism was
therefore logical (independent tasks per wave), not concurrent processes.

**Findings**
1. *Agent tool missing at runtime.* Fix for next time: start with `claude --agent orchestrator` (main
   thread), as `knowledge/orchestrator/docs/03-running-as-main-thread.md` recommends. No agent file change needed.
2. *`fetch-assets.mjs` falls back to 4.12.0* when `docs.opencv.org` is blocked. The official 4.13.0 file
   is in the GitHub release asset `opencv-4.13.0-docs.zip` (`doc/doxygen/html/opencv.js`). Now that it is
   vendored in `public/`, `assets.mjs` prefers it, so the fallback is no longer used. Knowledge
   `README.md`'s "re-run once 4.13.0 is vendored" is done: 33/33 pass.
3. *Pitfall reproduced:* the thenable-module hang (opencvjs-expert pitfall 1) hit a throwaway tuning script.
   The knowledge note was correct and saved time.
4. *Node 22 `node --test tests/`* does not accept a directory; use `tests/*.test.mjs`. Add to the QA notes.
5. No overlaps or scope breaches between roles were found. `validate-team.mjs`: 12 agents, 27 skills, OK.

No changes to `.claude/agents/`, `.claude/skills/` or the roster in this wave.
