# Changelog

## Unreleased — 4.0.0

- Replace v3's mandatory roadmap and personal context with portable project instructions, goal-based workspaces and reusable tool definitions.
- Separate outcome, execution and continuity checks. Define reset and recovery for every tool.
- Add inspect, init, goal, tool and check commands. Existing files are never replaced by the helper. See the [migration guide](plugins/context-harness/skills/harness/references/migration.md).
- Point both catalogs at `plugins/context-harness/` in the current checkout. Keep experimental records under `_lab/` outside the plugin.
