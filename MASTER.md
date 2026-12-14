# MASTER.md — Shorts Factory
read AGENTS.md and MASTER.md first in every new chat

## Repo Layout & Channels
- **Root (`.`)** — *Shorts Studio* (`src/`, `tools/`, `public/`, `skills/`, `.agents/`): faceless AI-voice Story & Short videos.
- **`channels/machine/`** — *Inside The Machine* (`src/`, `public/`, `AGENTS.md`, `BRIEF.md`): pixel-art isometric cutaways (no voice).
- **CI (`.github/workflows/`)** — `render.yml`, `render_sharded.yml` (root), `render-machine.yml` (`channels/machine`).

## Branch Safety Rule
- `main/master-merge` = safe, test new things on the `sandbox` branch.

## Preview & Render
- **Root (Shorts Studio):**
  - Preview: `npm run dev` (Remotion Studio)
  - Render: `npx remotion render StoryFlow out/<name>.mp4` (or `Story` / `Short`; CI via `render.yml` / `render_sharded.yml`)
- **Inside The Machine (`cd channels/machine`):**
  - Preview: `npm run dev` (Remotion Studio)
  - Render: CI via `.github/workflows/render-machine.yml` (or `npx remotion render Drill out/Drill-720.mp4 --gl=angle`)

## AI Tool Lanes
- `[AG]` Antigravity (weekly quota) = hard work (complex 3D/scenes, architecture, multi-step merges).
- `[OC]` OpenCode / DeepSeek (resets daily) = small tasks (dither/HUD tweaks, small bug fixes, CI fixes).

## Notes
- Do not use root `CLAUDE.md` (stale); use `AGENTS.md` (and `channels/machine/AGENTS.md` + `BRIEF.md` for Machine).
