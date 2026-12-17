# pstack — storyboard v2 (content draft)

Content only. No design yet. Same format as the Talos and VictoriaMetrics decks: a five-minute lightning talk, dense slides, no speaker notes, so everything the audience needs is on the slide.

pstack is a **write-in**. It is not a Thoughtworks Radar blip. The deck says so on the title slide and frames it with the blips around it (see [NOTES.md](NOTES.md#radar-context)).

Writing style: loosely ASD-STE100. Short, active sentences. Keep technical terms where they help.

Timing: 300 s. A live demo takes about 75 s, so the other slides get about 20 s each. That is tight. Slides marked *(optional)* are the first to cut.

## Table of contents

| # | Slide | Time | Job |
|---|---|---|---|
| 1 | Title | 10 s | Name, one-line pitch, "write-in" |
| 2 | Plausible is not proven | 20 s | The problem pstack solves |
| 3 | One command. The rest is a library. | 20 s | Structure: entry point, playbooks, skills, principles |
| 4 | Step 1: /setup-pstack | 15 s | Budget and models per role |
| 5 | Step 2: /poteto-mode | 30 s | What you write, what it does |
| 6 | Step 3: steer it | 20 s | Follow-ups, principle names, `/goal` |
| 7 | Side doors *(optional)* | 15 s | Skills you type yourself |
| 7b | Trust is built bottom-up *(optional)* | 15 s | Code checks before prose rules |
| 8 | Demo: pstack at 2,000 tokens/s | 75 s | OpenCode + Cerebras + pstack, live |
| 9 | What it costs | 20 s | Tokens, ceremony, Cursor-first, moving defaults |
| 10 | Its neighbors on the Radar | 20 s | Write-in, framed by real blips |
| 11 | Verdict | 15 s | Me: ? · Thoughtworks: not on the Radar |

Without 7 and 7b this is 245 s. With both it is 275 s, which leaves no slack for transitions. Keep one at most.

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

- Title: One command. The rest is a library.
- Four stacked boxes, top to bottom:
  - **1 entry point**: `/poteto-mode`. You type this.
  - **22 playbooks**: a step list for each kind of task. Bug fix, perf, feature, refactor, prototype, ship a PR, run overnight, ...
  - **36 skills**: tools the playbooks call. `/how`, `/why`, `/architect`, `/interrogate`, `/tdd`, `/unslop`, ...
  - **24 principles**: one rule each. "Prove it works." "Subtract before you add."
- Footer: Plain Markdown files, MIT. A Cursor plugin that also installs in Claude Code.

### 04 Step 1: /setup-pstack

- Box: **Pick a budget.** large = xhigh reasoning · medium = high · small = medium
- Box: **It finds your models** and gives each role one:
  - writes code (bug fix, feature, perf): Claude Opus 5.5
  - review panel: Claude Fable 5.2 · Claude Opus 5.5 · Gemini 4 Neon
- Box: **It writes one rule file.** Every pstack skill reads it. Run it again when your models change.
- Footnote: In Claude Code, a non-Claude model is skipped and that role uses your session model.

### 05 Step 2: /poteto-mode

- Prompt at the top: `/poteto-mode users get two notifications after a retry. repro first, then fix and verify.`
- Left box, **What you write** (one sentence each):
  - the goal
  - a check that can pass or fail
  - the proof you want to see
  - what you already know
  - your limits: "repro first", "don't change code yet"
- Right box, **What it does**, lit step by step:
  1. Matches a playbook: **Bug fix**
  2. Copies its steps into the todo list
  3. Reproduces the bug
  4. Hands the fix to a subagent, then reviews the diff
  5. Runs the repro again. It must pass.
  6. Opens a small PR
- Banner: Do not list skills. The playbook puts them in order.

### 06 Step 3: steer it

- Box: **Short follow-ups.** `continue` · `keep going until done` · `new task.` (it picks a new playbook)
- Box: **Say a principle name.** Each name is a full rule the agent has already read.
  - `prove it works` → run the real flow, show the records
  - `subtract before you add` → delete the old adapters first
  - `fix root causes` → find where it first went wrong
- Box: **Leave it running.** Give a finish line, not a time. Claude Code: `/goal all parser fixtures pass and zero old callers remain`. Cursor: `/loop`.

### 07 Side doors *(optional)*

Skills you type yourself, outside the main flow:

| When | Type |
|---|---|
| Before you start | `/in-your-own-words` · `/sharpen` · `/reframe` |
| Questions, no code change | `/how` · `/why` · `/teach` |
| Review a PR | `/interrogate` |
| After a long run | `/ketchup` · `/show-me-your-work` |
| Every few weeks | `/reflect` · `/correct` · `/automate-me` |

- Footer: `/poteto-help` when you don't know which one.

### 07b Trust is built bottom-up *(optional, from v1)*

- Visual: Lauren Tan's inverse pyramid of trust, cheapest catch at the base.
  - Base: types, lint rules, compilers, tests
  - Middle: runtime checks and formal verification
  - Top: prose rules, skills, AGENTS.md
  - Last resort: human review
- Box: When an agent repeats a mistake, add a check in code, not another line in AGENTS.md (`/correct`, `/no-prose`).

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
