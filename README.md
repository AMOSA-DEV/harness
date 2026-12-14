# Context Harness v4

**English** | [한국어](README_KO.md)

Set up a project so a new AI session can find the goal, resume work and verify the result. The project itself is the harness. There is no generated `harness/` folder. The resulting Markdown works without the plugin, a specific model or an orchestrator.

## Use the skill

Select `context-harness` from this checkout's local `harness-marketplace`. The [Codex catalog](.agents/plugins/marketplace.json) and [Claude Code catalog](.claude-plugin/marketplace.json) expose the same [harness skill](plugins/context-harness/skills/harness/SKILL.md). For standalone use, copy the entire `plugins/context-harness/skills/harness/` directory to your runtime's skills folder. Check for existing installations first; do not overwrite a different skill with the same name.

To install the plugin, run the block for your CLI from this repository root. If the marketplace name is already registered, check its source first. The local examples below work without installation.

```sh
codex plugin marketplace add .
codex plugin add context-harness@harness-marketplace
```

```sh
claude plugin marketplace add .
claude plugin install context-harness@harness-marketplace
```

### Example requests

- “Set up a v4 harness using our existing tests and domain vocabulary.”
- “Audit our existing harness for gaps and conflicts without modifying files.”
- “Find duplicate rules, compare a proposed consolidation on the same task, and show me the diff before applying it.”
- “Capture the goal, completion criteria and CSV constraints for the monthly handoff.”
- “Define a spreadsheet adapter and recovery checks for our existing ledger tool.”

## Generated project layout

```text
AGENTS.md
CLAUDE.md                  (--claude)
context/
├── ABOUT-PROJECT.md
├── WORKING-RULES.md
├── PROTOCOL.md
├── EVALUATION.md
├── GLOSSARY.md
├── IMPOSSIBLE.md
└── templates/
    ├── GOAL.md
    ├── TASK.md
    └── DECISION.md
tools/
├── README.md
└── _template/
    ├── TOOL.md
    ├── adapters/
    └── tests/
_workspace/
└── goals/
```

- **context/** holds project knowledge, procedures and evaluation criteria. Record reproducible limitations and review triggers, not transient outages.
- **tools/** defines reusable capabilities and adapters. Restore only state owned by the work on success, failure or cancellation. Preserve user work and deliverables.
- **_workspace/goals/** holds a `<id>/GOAL.md` per resumable goal. Skip paperwork for one-off work. Add tasks/, decisions/, artifacts/ and checks/ only when needed.

## Try it locally

Run from the plugin checkout. Replace `../project` with an **existing target directory**. The optional helper uses Node.js 20+ with no extra packages. See [setup](plugins/context-harness/skills/harness/references/setup.md) for manual setup and command details.

```sh
node plugins/context-harness/skills/harness/scripts/harness.mjs inspect "../project"
node plugins/context-harness/skills/harness/scripts/harness.mjs init "../project" --purpose "Monthly sales analysis" --claude
node plugins/context-harness/skills/harness/scripts/harness.mjs goal "../project" 20261214-sales --purpose "Compare net sales" --done "Write summary.csv" --done "Write report.md" --constraint "Columns: region,net_won" --constraint "Order: East, West, TOTAL"
node plugins/context-harness/skills/harness/scripts/harness.mjs check "../project"
```

`inspect` and `check` are read-only. `init` adds only missing paths. The helper scaffolds files; the skill reads project evidence and adapts the purpose, working rules and verification steps. Conflicting instructions require review, not replacement.

```sh
node plugins/context-harness/skills/harness/scripts/harness.mjs tool "../project" ledger
```

This creates a tool draft, not an installed implementation. Replace the prompts with actual procedures before expecting `check` to pass. A successful structure check cannot replace [outcome, execution and continuity evaluation](plugins/context-harness/skills/harness/assets/templates/context/EVALUATION.md).

## Migrating from v3

Follow the [migration guide](plugins/context-harness/skills/harness/references/migration.md). Preserve prior work and link existing equivalents instead of duplicating them. Use ROADMAP, BRIEF and HANDOFF only for goals that need them. Personal profiles, brand voice, LESSONS and audit/human/machine folders are not scaffolded.

Tests: `node --test tests/harness.test.mjs` · [Changelog](CHANGELOG.md) · [Apache 2.0](LICENSE) — based on robin’s [Harness](https://github.com/revfactory/harness).
