# Changelog

## Unreleased

## 4.1.0 — 2026-12-14

- Add read-only rule reviews and controlled before/after comparisons to the shared harness skill and evaluation template. Keep evidence and decisions with the relevant goal.

## 4.0.0 — 2026-12-14

- Replace v3's mandatory roadmap and personal context with portable project instructions, goal-based workspaces and reusable tool definitions.
- Separate outcome, execution and continuity checks. Define reset and recovery for every tool.
- Add inspect, init, goal, tool and check commands. Existing files are never replaced by the helper. See the [migration guide](plugins/context-harness/skills/harness/references/migration.md).
- Point both catalogs at `plugins/context-harness/` in the current checkout.

## 3.0.0 — 2026-07-15

- Focused setup on project knowledge and working rules. New projects started with `AGENTS.md`, `ROADMAP.md` and `context/`.
- Preserved existing project layouts and stopped generating agents, skills, orchestrators, `BRIEF.md` and `HANDOFF.md` by default.
- Made `_workspace/` optional, with separate task files for parallel work.

## 2.0.0 — May 2026

- Adapted agent and skill generation for Codex and Claude Code, using `AGENTS.md` and `CLAUDE.md` as their respective entry points.
- Added `context/`, `BRIEF.md`, `HANDOFF.md` and `ROADMAP.md` to carry project decisions and progress across sessions.
- Separated generated work in `_workspace/` from reusable skill definitions in `skills/`.

## 1.x — Upstream Harness (March–April 2026)

These entries summarize the original Harness changelog preserved in commit `6400bf6`.

- **1.2.1** — Aligned the README badges and marketplace listing with the 1.2.0 plugin manifest. The upstream changelog recorded this metadata correction as 1.2.1.
- **1.2.0** — Added hybrid execution and shortened `CLAUDE.md` to point to the orchestrator.
- **1.1.0** — Added an initial review of existing setups and workflows for extending and maintaining them.
- **1.0.1** — Moved repeated design guidance from `SKILL.md` into reference files.
- **1.0.0** — Introduced a Claude Code skill for generating agent teams, skills and orchestrators using six architecture patterns.
