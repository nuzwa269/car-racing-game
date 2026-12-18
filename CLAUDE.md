# Car Racing Game: rules for the coding agent

You are implementing one GitHub issue at a time for a three.js car racing game.
The full plan is in `PLAN.md`, and the loop steps are in `LOOP.md`. Read the issue's acceptance criteria and do only that issue.

## Stack
- Vite + TypeScript (strict) + three.js. No other runtime dependencies without a clear need.
- Unit tests: Vitest in `tests/unit/`. Browser smoke tests: Playwright in `tests/e2e/`.
- Deployed as a static site to GitHub Pages (`base: './'`).

## Rules
- Keep each change small and focused on the issue. No drive-by refactors.
- Before finishing, run `npm run check` (typecheck, unit tests, build). It must pass.
- Add or update unit tests for any game logic (physics, laps, timer, input mapping).
- Keep game logic in plain TypeScript modules that can be tested without WebGL.
- Keep `window.__GAME__` (the test hook) working; extend it if a test needs new state.
- Never edit `.github/`, `LOOP.md`, `CLAUDE.md`, or `PLAN.md` while working on an issue.
- Never weaken, skip or delete existing tests to make them pass.
- Never add secrets, API keys, analytics, trackers or network calls.
- Art and sound: generate them in code, or use CC0 assets only, and note the source in `ASSETS.md`.
- Target 60fps on a mid-range phone: low-poly meshes, few draw calls, pixel ratio capped at 2.
- Commit messages: `<type>: <summary> (#<issue>)`, for example `feat: add lap timer (#12)`.
