# Car Racing Game

A small three.js car racing game for the browser, built by an hourly Claude loop: Claude writes the
code for one issue at a time, CI and a second Claude review check it, and passing changes are
merged and deployed to GitHub Pages. See `PLAN.md` for the scope and `LOOP.md` for the loop steps.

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

## Loop controls

- No API keys or secrets are needed.
- Pause the loop: open an issue with the `stop` label, or pause the scheduled task.
- Approve a milestone: add the `approved` label to its "Play test" issue.
- A PR or issue labelled `needs-human` also pauses the loop until the label is removed.
