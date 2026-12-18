# pstack — storyboard v4 (wording draft)

Words and layout only. No visual design yet. Five-minute lightning talk, dense slides, no speaker notes.

v4 follows David's own story order: skills in one slide → why this write-in → who made it and the overnight story → how you use it → the core features → demo → who it's for → verdict.

Style from the Talos and VictoriaMetrics decks: short claim or question titles, CAPS box labels, one fictional example carried through, a one-line banner at the bottom, verdict with ring bar and a two-line closing.

## Table of contents

| # | Slide | Time | Job |
|---|---|---|---|
| 1 | Title | 10 s | Name, pitch, write-in |
| 2 | Skills in one slide | 20 s | File structure, example, plugins, progressive disclosure |
| 3 | Why this one? | 25 s | Write-in next to mattpocock/skills; agents know the rules but skip them; tokens for trust |
| 4 | Who made it | 20 s | Lauren Tan, career, the overnight story |
| 5 | The trust curve | 15 s | Her five stages, from watching one agent to auto-merge |
| 6 | What is in pstack | 15 s | 1 entry point, 22 playbooks, 36 skills, 24 principles |
| 7 | How you use it | 30 s | `/setup-pstack`, then `/poteto-mode` and the cascade |
| 8 | Core feature: the agent runs your app | 20 s | Verification skill, feature map, control CLI |
| 9 | Core feature: skills get unit tests | 15 s | Blinded evals |
| 10 | Core feature: mistakes become code | 15 s | `/correct`, lint rules, the morning audit |
| 11 | Demo | 60 s | OpenCode + Cerebras, live |
| 12 | Who it's for | 15 s | Good fit / maybe not |
| 13 | Verdict | 15 s | Ring, closing line, URL |

Total: 275 s. First cuts if it runs long: slide 5 (fold one line into slide 4), slide 9 (fold into slide 8's banner).

## Slides

### 01 Title

- Kicker: WINTER 2026 · TECH RADAR
- **pstack**
- Subtitle: *Agent skills that make the agent prove it*
- Line: Thoughtworks Radar: write-in · 5 min

### 02 Skills in one slide

- Title: A skill is a folder with a Markdown file
- Left, file tree:

  ```text
  release-notes/
  ├── SKILL.md       name, description, steps
  ├── scripts/       optional: code the agent runs
  ├── references/    optional: docs it reads when needed
  └── assets/        optional: templates
  ```

- Middle, the example `SKILL.md`:

  ```markdown
  ---
  name: release-notes
  description: Write release notes from merged PRs.
    Use when asked for release notes or a changelog.
  ---
  1. Run scripts/merged-prs.sh to list PRs since the last tag.
  2. Group them: features, fixes, chores.
  3. Write one line per PR, with a link.
  ```

- Right, LOADED A LITTLE AT A TIME (three steps, top to bottom):
  1. At start: only the name and description.
  2. When a task matches: the rest of `SKILL.md`.
  3. When a step needs it: a script or a reference file.
- Bottom box, SKILL LIBRARIES: Anthropic made the format for Claude (October 2025), then opened it (agentskills.io). Cursor, Codex, Copilot, OpenCode and others read it now. A library is a set of skills from one person or a team, usually installed as a plugin. Some skills are only docs. Some ship scripts.
- Banner: Many small skills, not one big prompt. The agent loads only what the task needs.

### 03 Why this one?

- Title: Why this one?
- Left box, ON THE RADAR: mattpocock/skills, Trial (November 2026). Small skills you adapt and compose.
- Right box, THE WRITE-IN: pstack. Another skill library I kept hearing about.
- Middle, the problem, as a short exchange:
  - An agent copies the same `toTitleCase` helper into 20 files.
  - `you:` DRY this up.
  - `agent:` Done. One shared helper, 20 imports.
  - Caption: It knows how. It doesn't do it unless you tell it.
- Box, WHAT PSTACK DOES: tells the agent, every time. Principles, checks and second opinions, built into each task.
- Box, THE TRADE:
  - you pay: a lot of tokens
  - you get: robustness you can build on, and a reason to trust the agent with more
- Banner: pstack kicks the agent in the pants, on every task, so you don't have to.

### 04 Who made it

- Title: p is for poteto
- Left, a timeline:
  - Netflix
  - Meta: React core team, React Compiler
  - Cursor: agent performance
  - August 2026: Cursor joins SpaceXAI
  - Now: the Grok Bot team at SpaceXAI
- Name line: **Lauren Tan** (poteto). pstack = poteto stack. Open-sourced May 2026, MIT.
- Right box, THE OVERNIGHT STORY:
  - At first, she watched one agent all day.
  - So she wrote down how she works, as skills.
  - Then months of verification skills and lint rules, one guardrail at a time.
  - One morning: about 20 PRs, already merged.
  - Now: agents merge while she sleeps. In the morning, she reads the commit history.
- Footnote: About 2,500 PRs in August 2026, her own count. Much of it is cleanup and refactoring.
- Banner: She says installing pstack alone does not get you there. The checks take months.

### 05 The trust curve

- Title: Trust is earned in steps
- Five steps, left to right, each one a little higher:
  1. Watch one agent. Correct it on the spot.
  2. Write each correction into a skill.
  3. Give the agent a way to run the app and prove its work.
  4. Run a squad of agents.
  5. Let them merge their own PRs.
- Banner: The curve is your own trust. There is no shortcut.

### 06 What is in pstack

- Title: One command. The rest is a library.
- Four stacked boxes:
  - **1 ENTRY POINT** · `/poteto-mode`. You type this.
  - **22 PLAYBOOKS** · a step list for each kind of task: bug fix, perf, feature, refactor, prototype, open a PR, run overnight, ...
  - **36 SKILLS** · tools the playbooks call: `/how`, `/why`, `/architect`, `/interrogate`, `/tdd`, `/unslop`, ...
  - **24 PRINCIPLES** · one rule each: "Prove it works." "Subtract before you add." "Fix root causes."
- Banner: pstack skills run only when you type them or a playbook calls them.

### 07 How you use it

- Title: You type one command. It picks the rest.
- Top-left, ONCE: `/setup-pstack`. Pick a budget. It gives each role a model: Claude Opus 5.5 writes code; Fable 5.2, Opus 5.5 and Gemini 4 Neon review.
- Prompt across the middle:
  `/poteto-mode users get two notifications after a retry. repro first, then fix and verify.`
- Left box, YOU WRITE: the goal · a check that can pass or fail · the proof you want · what you know · your limits
- Right box, THE CASCADE (lit step by step):
  1. picks a playbook: **Bug fix**
  2. copies its steps into the todo list
  3. loads the skills each step needs: `/why` for history, `/architect` for the fix
  4. reproduces the bug
  5. hands the fix to a subagent, then reviews the diff
  6. runs the same repro. It must pass.
  7. opens a small PR
- Bottom strip, THEN: `continue` · `new task.` · say a principle: `prove it works` · leave it running: `/goal <finish line>` (Claude Code) or `/loop` (Cursor)
- Banner: Don't list skills. The playbook puts them in order.

### 08 Core feature: the agent runs your app

- Title: Without this, you are the verifier
- Left, what `/create-verification-skill` writes for a fictional Notes app:

  ```text
  .cursor/skills/verify-notes/
  ├── SKILL.md        Launch · Doctor · Drive · Evidence · Cleanup
  └── features/       the feature map
      ├── README.md       index of every feature
      ├── create-note.md
      └── search.md
  ```

- Middle, one feature file, `create-note.md`, four sections:
  - **Sub-features**: open, save, cancel, create from the CLI
  - **How to get to it**: the "New note" button · press `n` · `notes create --title ...`
  - **Driving it**: `control-notes browser click --role button --name "New note"`
  - **Proof**: a screenshot, plus a second read of the saved note
- Right box, THE CONTROL CLI: when agents keep writing throwaway scripts to click through the app, build one small CLI they all use. Fewer tokens, the same steps every run. JSON output, `--dry-run`, clear `--help`.
- Banner: It interviews your repo, not you. Then it proves itself once, end to end.

### 09 Core feature: skills get unit tests

- Title: Change a skill, run an eval
- Steps:
  1. Write the checks and the rubric before the run.
  2. Run the changed skill next to an unchanged control, on the same tasks.
  3. Hide the test: no "eval", "test" or "judge" in any name the agent sees.
  4. Run each case at least twice.
  5. Grade with code first. Then one judge from a different model vendor.
  6. Read every output yourself.
- Box: She loops a skill change until it scores 10 out of 10.
- Banner: An agent that knows it is being tested acts differently.

### 10 Core feature: mistakes become code

- Title: Fix it in code, not in AGENTS.md
- Left, a pyramid, cheapest catch at the base:
  - types, lint rules, tests
  - runtime checks
  - prose: skills, AGENTS.md
  - last: a human reviewer
- Right box, THE SKILLS:
  - `/correct`: finds mistakes agents repeat in your commits and reviews, then adds a lint rule, type or test. It proves the new check fails on a real past mistake.
  - `/no-prose`: turns rules in AGENTS.md into checks, and deletes text that changes nothing.
- Box, THE MORNING AUDIT: read the commit history. Revert what looks wrong. Add a lint rule so it can't happen again.
- Banner: Same mistake twice? It becomes a check.

### 11 Demo

- Title: Same skills, a faster engine
- Three boxes:
  - **AGENT** · OpenCode (Thoughtworks Radar: Adopt)
  - **MODEL** · Qwen 3.8 27B on Cerebras, about 1,800 tokens/s
  - **SKILLS** · pstack, through the community OpenCode port
- Setup:

  ```bash
  opencode auth login              # pick Cerebras, paste the key
  npx open-pstack --only opencode
  ```

- Then the terminal: `/poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.`
- Watch for: the playbook steps · the repro fails · the same repro passes.

### 12 Who it's for

- Title: Who it's for
- Box, GOOD FIT:
  - bugs that don't reproduce on the first try
  - migrations and refactors across many files
  - teams ready to build verification skills and lint rules
  - work you want to hand off overnight, later
- Box, MAYBE NOT:
  - one-line fixes and quick questions. The ceremony costs more than the fix.
  - tight token budgets. Top models on most roles, review panels of three.
  - installing 60 skills you won't read. Radar Caution: agent skill cognitive surrender.
  - Cursor-only parts in Claude Code: Automations, Bugbot, cloud agents.
- Banner: Even if you never install it, read the 24 principles.

### 13 Verdict

- Title: Verdict
- Ring bar: HOLD · ASSESS · TRIAL · ADOPT
- Thoughtworks: write-in, not on the Radar · Me: ___
- Closing, two lines:
  - A prompt says what you want.
  - pstack makes the agent prove it.
- dbirks.github.io/techradar/2026/pstack/

## Open decisions

- Your ring (slide 13).
- Slide 5: keep, or fold one line into slide 4.
- Demo model: Qwen 3.8 27B (150K tokens/minute cap) or Inkling 2 Small (preview ends 2027-01-13).
- Slide 3: the `toTitleCase` example is invented. Swap in a real one from your own agent work if you have it.

## Options to choose from

- **Subtitle:** Agent skills that make the agent prove it · Make the agent prove it · Go deep first · A kick in the pants, every task · Skills for agents you can leave alone
- **Slide 3 banner:** pstack kicks the agent in the pants, on every task, so you don't have to. · It knows the rules. pstack makes it follow them. · You pay in tokens. You get back trust. · The agent can do it. pstack makes sure it does.
- **Slide 4 title:** p is for poteto · Who made it · The engineer who sleeps while agents merge · From watching one agent to 2,500 PRs
- **Slide 8 title:** Without this, you are the verifier · The agent runs your app · A map of every feature · Proof, not "it compiles"
- **Closing line:** A prompt says what you want. pstack makes the agent prove it. · Trust one agent. Then run ten. · Go deep first. Then go wide. · Install it in a minute. Earn the trust in months.
