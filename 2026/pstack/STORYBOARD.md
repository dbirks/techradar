# pstack — storyboard v1 (content draft)

Content only. No design yet. Same format as the Talos and VictoriaMetrics decks: a five-minute lightning talk, dense slides, no speaker notes, so everything the audience needs is on the slide.

pstack is a **write-in**. It is not a Thoughtworks Radar blip. The deck says so on the title slide and frames it with the blips around it (see [NOTES.md](NOTES.md#radar-context)).

Writing style: loosely ASD-STE100. Short, active sentences. Keep technical terms where they help.

Timing: 300 s. A live demo takes about 75 s, so the other slides get about 20 s each. That is tight. Slides marked *(optional)* are the first to cut.

## Table of contents

| # | Slide | Time | Job |
|---|---|---|---|
| 1 | Title | 10 s | Name, one-line pitch, "write-in" |
| 2 | Plausible is not proven | 25 s | The problem pstack solves |
| 3 | What pstack is | 20 s | Who made it, what it is, one command |
| 4 | What is in the box | 20 s | 1 router, 22 playbooks, 36 skills, 24 principles, 2 subagents |
| 5 | One prompt, one playbook | 30 s | How `/poteto-mode` runs a task |
| 6 | Trust is built bottom-up | 25 s | The verification idea: code checks before prose rules |
| 7 | Principles you can say out loud *(optional)* | 15 s | Six principle names that steer an agent |
| 8 | Demo: pstack at 2,000 tokens/s | 75 s | OpenCode + Cerebras + pstack, live |
| 9 | What it costs | 20 s | Tokens, ceremony, Cursor-first, moving defaults |
| 10 | Its neighbors on the Radar | 25 s | Write-in, framed by real blips |
| 11 | Verdict | 15 s | Me: ? · Thoughtworks: not on the Radar |

## Slides

### 01 Title

- Kicker: Winter 2026 · Tech Radar · **write-in**
- **pstack**
- Box: Lauren Tan's agent skills for rigorous coding · Not on the Radar (write-in) · 5 min
- Visual idea: a stack of skill cards that fan out into a todo list.

### 02 Plausible is not proven

- Line: Coding agents write code that looks right. Looking right is not the same as working.
- Three short failure cards: "fixed" a bug it never reproduced · tests pass because the test changed · a 400-line diff for a 10-line fix.
- Quote box: "if you want to go fast, go deep first." Lauren Tan, pstack README.
- Optional number box (her numbers, self-reported): about 3,000 PRs to production in one month, revert rate near 0.5%.

### 03 What pstack is

- Box: An open-source (MIT) plugin of agent skills by **Lauren Tan** (poteto). Engineer at Cursor, React core team.
- Box: Her daily workflow, as plain `SKILL.md` files. First published May 2026. Built for Cursor. Also installs in Claude Code, and community ports run it in OpenCode, Pi, Codex and more.
- Box: You remember one command: **`/poteto-mode`**. It picks the rest.

### 04 What is in the box

Five boxes, counts large:

- **1 router**: `/poteto-mode` reads your task and picks a playbook.
- **22 playbooks**: bug fix, perf, feature, refactoring, prototype, babysit a PR, overnight run, ...
- **36 skills**: `/how`, `/why`, `/architect`, `/arena`, `/swarm`, `/interrogate`, `/tdd`, `/unslop`, ...
- **24 principles**: one rule each, such as "prove it works" and "subtract before you add".
- **2 subagents**: `poteto-agent` (does the delegated work) and Comment Sicko (reviews comments).
- Footer: No planning skills on purpose. "the best spec is code."

### 05 One prompt, one playbook

- Prompt at the top: `/poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.`
- Step strip, lit one by one:
  1. Restate the goal and the smallest fix.
  2. Match a playbook: **Bug fix**. Copy its steps into the todo list.
  3. Reproduce the bug with evidence.
  4. Delegate the fix to a subagent. Review its diff.
  5. Run the same repro. It must pass. "Inconclusive" is not a pass.
  6. Open a small PR.
- Box: It does not ask before reversible work. It always stops before force-push, deploys, data deletion and customer messages.

### 06 Trust is built bottom-up

- Visual: Lauren Tan's inverse pyramid of trust, cheapest catch at the base.
  - Base: types, lint rules, compilers, tests
  - Middle: runtime checks and formal verification
  - Top: prose rules, skills, AGENTS.md
  - Last resort: human review
- Box: When an agent repeats a mistake, add a check in code, not another line in AGENTS.md.
- Box: pstack skills that do this: `/interrogate` (several models try to break the diff; keep only what a run proves), `/correct`, `/no-prose`, `/create-verification-skill`.

### 07 Principles you can say out loud *(optional)*

Six principle cards. Saying the name mid-task steers the agent.

- **Laziness protocol**: the smallest change that solves it.
- **Subtract before you add**: delete dead weight first.
- **Prove it works**: check the real artifact, not "it compiles".
- **Fix root causes**: go back to where it first went wrong.
- **Build the lever**: write the script or codemod, not 40 hand edits.
- **Never block on the human**: proceed on reversible work, report after.

### 08 Demo: pstack at 2,000 tokens/s

See [DEMO.md](DEMO.md). On the slide, the onboarding commands only:

```bash
curl -fsSL https://opencode.ai/install | bash
opencode auth login            # pick Cerebras, paste the key
npx open-pstack --only opencode
```

- Box: Same skills, different engine. OpenCode (Radar: Adopt) runs the agent. Cerebras runs the model, fast.
- Then switch to the terminal for the live run.

### 09 What it costs

- **Tokens.** Default roles run frontier models at high effort, and review panels run three models at once. Bills add up fast.
- **Ceremony.** A one-line fix does not need a playbook. Use plain chat for small work.
- **Cursor-first.** Automations, Bugbot and cloud agents do not exist in Claude Code. Those steps are skipped.
- **Moving opinions.** Default code model in October: Grok 4.7. In December: Claude Opus 5.5. Recheck after each update.

### 10 Its neighbors on the Radar

| Blip | Ring | What it says about pstack |
|---|---|---|
| Superpowers | Assess (Apr 2026) | Same idea: a workflow plugin made of skills |
| mattpocock/skills | Trial (Nov 2026) | The small, composable version |
| Unattended overnight agentic builds | Trial (Nov 2026) | pstack has playbooks for this |
| Agent skill cognitive surrender | Caution (Nov 2026) | Do not install 60 skills you have not read |
| Blanket frontier model usage | Caution (Nov 2026) | Its defaults use top models for most roles |

### 11 Verdict

- Radar strip: **Me: ___** · Thoughtworks: write-in, not on the Radar.
- Box: Use `/poteto-mode` for hard work: bugs you cannot reproduce, migrations, overnight runs.
- Box: Read the 24 principles even if you never install it. Then steal the ones you like.
- Closing line, see options.

## Open decisions

- Your ring. Assess fits "try it on hard tasks and learn from it". Trial fits if the demo and your own use go well.
- Keep slide 7 or cut it for demo time.
- Slide 2: lead with the failure cards or with her numbers.
- Demo live, or recorded with a live fallback (see [DEMO.md](DEMO.md)).

## Options to choose from

- **Subtitle:** Go deep first · Agent skills that prove their work · One command, twenty-two playbooks · Plausible is not proven · A senior engineer's habits, as skills
- **Slide 2 title:** Plausible is not proven · Looks right, is it right? · Fast is not the hard part · The slop problem
- **Slide 6 title:** Trust is built bottom-up · Checks before prose · Fix it in code, not in AGENTS.md · Cheapest catch first
- **Closing line:** Go deep first, then go wide. · Trust one agent before you run ten. · Steal the principles, even if you skip the plugin. · Make the agent prove it.
