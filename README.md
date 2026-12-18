# Car Racing Game

A small three.js car racing game for the browser, built by an autonomous GitHub Actions loop:
Claude writes the code for one issue at a time, CI and a ChatGPT review check it, and passing
changes are merged and deployed to GitHub Pages. See `PLAN.md` for the scope and the loop design.

## Run locally

```bash
npm ci
npm run dev
```

## Checks

```bash
npm run check   # typecheck, unit tests, build
npm run e2e     # Playwright smoke test (desktop and mobile)
```

## Loop controls (repository settings)

- Secrets: `ANTHROPIC_API_KEY` (or `CLAUDE_CODE_OAUTH_TOKEN`), `OPENAI_API_KEY`.
- Variables: `LOOP_ENABLED` (`true` to run), optional `MAX_ISSUES_PER_DAY`, `CLAUDE_MODEL`, `OPENAI_MODEL`.
- Stop at any time: set `LOOP_ENABLED` to `false`, or open an issue with the `stop` label.
