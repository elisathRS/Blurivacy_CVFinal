---
name: git-and-github-workflow
description: "Git and GitHub workflow for Blurivacy \u2014 branches, commit messages, pull requests to main, and how merges trigger Netlify deploys. Use when committing, branching, opening PRs, or releasing."
---

# Git and GitHub workflow

- `main` is production: every push deploys to Netlify. Keep it green.
- Work on short-lived branches (`feat/review-screen`, `fix/worker-timeout`). PRs get Netlify **deploy previews**, so run QA there.
- Commits are small and focused, with imperative messages ("Add worker watchdog"). The body says *why*.
- Never commit secrets (there should be none), `node_modules/`, Playwright reports or traces. Add a `.gitignore`.
- Vendored binaries: `public/vendor/opencv/<version>/opencv.js` and `public/models/opencv-<version>/*.xml`. Record their source URL and SHA-256 in `public/vendor/README.md`.
- PR checklist: tests pass, the privacy review is unaffected (or updated), docs are updated, and the deploy preview has been checked.
- Releases: tag `vX.Y.Z` on `main`. The changelog goes in `docs/CHANGELOG.md`.
- Only the orchestrator (or an agent it explicitly assigns) pushes to `main`.
