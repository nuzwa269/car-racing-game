# Plan: three.js car racing game MVP

## MVP goal
A player opens the link, drives one car around one track for 3 laps, sees lap times and a best time,
on desktop (keyboard) and mobile (touch). Static site on GitHub Pages.

## In the MVP
- One closed-loop track with walls, start/finish line and 3 checkpoints (no shortcut cutting).
- One car with simple arcade physics: throttle, brake/reverse, steering, wall collision that stops or slows the car.
- Chase camera that follows the car smoothly.
- 3 laps, per-lap time, total time, best time saved in localStorage.
- UI: start screen, 3-2-1 countdown, HUD (speed, lap, time), pause, finish screen, restart.
- Controls: arrow keys and WASD; on-screen touch buttons on mobile.
- Sound: engine sound whose pitch follows speed, collision, countdown beeps, mute toggle (Web Audio, generated in code).
- Performance: 60fps target on mid-range phones, total download under about 5 MB.

## Later (not in the MVP)
More tracks and cars, AI opponents, ghost car, online leaderboard, settings menu, Urdu/English UI,
gamepad and tilt controls, heavier physics engines (Rapier, cannon-es), music.

## Milestones
- M1 Foundation: Vite project, three.js scene, CI, Pages deploy, loop workflows (done by setup).
- M2 Driving: car model, input, physics, chase camera.
- M3 Race: track, checkpoints, laps, timer, best time.
- M4 UI and sound: screens, HUD, touch controls, sounds.
- M5 Launch prep: performance, mobile checks, bug fixes, page title and share image.

## How the loop works
A scheduled Claude session runs once an hour and follows `LOOP.md`: it takes the next `ready`
issue in the lowest open milestone, implements it on a branch, opens a PR, waits for CI, gets a
second independent Claude review, and merges when both pass (up to 3 fix rounds, then
`needs-human`). Merges to `main` deploy to GitHub Pages. No API keys are used.

When a milestone's issues are all closed, the loop opens a "Play test" issue and waits until the
owner adds the `approved` label to it. An open issue labelled `stop` halts the loop.
