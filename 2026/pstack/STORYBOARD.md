# pstack — storyboard v3 (wording draft)

Words and layout only. No visual design yet. Five-minute lightning talk, dense slides, no speaker notes.

Style taken from the Talos and VictoriaMetrics decks:

- Build up from basics for a mixed audience before the product appears (Talos starts at "one API runs containers"; VictoriaMetrics at "three things you can watch").
- Titles are short claims, questions, or plain labels: "Why not SSH and Docker Compose?", "Cardinality", "Who it's for".
- One fictional, concrete example carried through (acme/shop, `checkout`).
- Small caps labels on boxes: WHAT IF YOU NEED, WHAT IS LEFT, GOOD FIT, MAYBE NOT.
- A one-line banner at the bottom that lands the point: "You can still debug. You do it through the API."
- Definitions with a colon: "Cardinality: the number of unique series."
- Verdict slide: ring bar, Thoughtworks vs Me, a two-line closing, the URL.

pstack is a **write-in**: not a Thoughtworks Radar blip.

## Table of contents

| # | Slide | Time | Job |
|---|---|---|---|
| 1 | Title | 10 s | Name, pitch, write-in |
| 2 | A skill is a Markdown file *(optional)* | 20 s | Basics: skills and plugins |
| 3 | Why not just prompt it? | 25 s | The problem, in the Talos "Why not SSH" pattern |
| 4 | One command. The rest is a library. | 20 s | Structure |
| 5 | Step 1: pick your models | 15 s | `/setup-pstack` |
| 6 | Step 2: give it a goal and a check | 30 s | `/poteto-mode`, what you write and what it does |
| 7 | Step 3: steer it | 20 s | Follow-ups, principle names, `/goal` |
| 8 | Skills you type yourself *(optional)* | 15 s | The side doors |
| 9 | Demo | 75 s | OpenCode + Cerebras, live |
| 10 | Who it's for | 20 s | Good fit / maybe not, incl. costs |
| 11 | Its neighbors on the Radar | 20 s | Write-in context |
| 12 | Verdict | 15 s | Ring, closing line, URL |

Without 2 and 8: 270 s. Keep at most one of them. Slide 2 can go if the audience saw the agent skills talk.

## Slides

### 01 Title

- Kicker: WINTER 2026 · TECH RADAR
- **pstack**
- Subtitle: *Make the agent prove it* (see options)
- Line: Thoughtworks Radar: not on it (write-in) · 5 min

### 02 A skill is a Markdown file *(optional)*

- Title: A skill is a Markdown file the agent reads when it needs it
- Left, a file box: `release-notes/SKILL.md`

  ```markdown
  ---
  name: release-notes
  description: Write release notes from merged PRs.
    Use when asked for release notes or a changelog.
  ---
  1. List the PRs merged since the last tag.
  2. Group them: features, fixes, chores.
  3. Write one line per PR, with a link.
  ```

- Right, three boxes:
  - **SKILL**: a folder with a `SKILL.md`. The agent sees only the name and description until it needs the rest.
  - **PLUGIN**: a bundle of skills (and agents, hooks) you install with one command.
  - **SAME FORMAT**: Claude Code, Cursor, Codex, OpenCode and others read it.
- Banner: pstack is a plugin of 60 skills.

### 03 Why not just prompt it?

- Title: Why not just prompt it?
- Top, a short exchange:
  - `you:` fix the duplicate notification bug
  - `agent:` Fixed! I added a check in `sendNotification`.
- Box, WHAT IF YOU NEED:
  - proof the bug happened before the fix?
  - the real cause, not the first plausible one?
  - a test that fails first, then passes?
  - a 10-line diff, not 400 lines?
  - a second model to try to break it?
  - to leave it running overnight, and trust the result?
- Banner: You can write all of that in every prompt. Or you can install it once.

### 04 One command. The rest is a library.

- Title: pstack: one command, the rest is a library
- Four stacked boxes:
  - **1 ENTRY POINT** · `/poteto-mode`. You type this.
  - **22 PLAYBOOKS** · a step list for each kind of task: bug fix, perf, feature, refactor, prototype, open a PR, run overnight, ...
  - **36 SKILLS** · tools the playbooks call: `/how`, `/why`, `/architect`, `/interrogate`, `/tdd`, `/unslop`, ...
  - **24 PRINCIPLES** · one rule each: "Prove it works." "Subtract before you add." "Fix root causes."
- Side box, WHO MADE IT: Lauren Tan (poteto). Engineer at Cursor. React core team. Her daily workflow, open-sourced in May 2026. MIT.
- Banner: pstack skills run only when you type them or a playbook calls them.

### 05 Step 1: pick your models

- Title: Step 1: `/setup-pstack`
- Three boxes, left to right:
  - **PICK A BUDGET** · large: xhigh reasoning · medium: high · small: medium
  - **IT FINDS YOUR MODELS** · and gives each role one. Writes code: Claude Opus 5.5. Review panel: Claude Fable 5.2 · Claude Opus 5.5 · Gemini 4 Neon.
  - **IT WRITES ONE RULE FILE** · Every pstack skill reads it. Run it again when your models change.
- Footnote: In Claude Code, the commands start with `/pstack:`, and a non-Claude model is replaced by your session model.

### 06 Step 2: give it a goal and a check

- Title: Step 2: give it a goal and a check
- Prompt across the top:
  `/poteto-mode users get two notifications after a retry. repro first, then fix and verify.`
- Left box, YOU WRITE (one sentence each):
  - the goal
  - a check that can pass or fail
  - the proof you want to see
  - what you already know
  - your limits: "repro first", "don't change code yet"
- Right box, IT DOES (lit step by step):
  1. matches a playbook: **Bug fix**
  2. copies its steps into the todo list
  3. reproduces the bug
  4. finds the cause with evidence, not guesses
  5. hands the fix to a subagent, then reviews the diff
  6. runs the same repro. It must pass.
  7. opens a small PR
- Banner: Don't list skills. The playbook puts them in order.

### 07 Step 3: steer it

- Title: Step 3: steer it, don't rewrite it
- Three boxes:
  - **SHORT FOLLOW-UPS** · `continue` · `keep going until done` · `new task.` picks a new playbook
  - **SAY A PRINCIPLE** · each name is a full rule the agent already read
    - `prove it works` → run the real flow, show the records
    - `subtract before you add` → delete the old code first
    - `fix root causes` → find where it first went wrong
  - **LEAVE IT RUNNING** · give a finish line, not a time
    - Claude Code: `/goal all parser fixtures pass and zero old callers remain`
    - Cursor: `/loop`
- Banner: It goes ahead on anything you can undo. It stops before force-push, deploys and deletes.

### 08 Skills you type yourself *(optional)*

- Title: Skills you type yourself
- Table (same shape as "talosctl instead of SSH"):

  | WHEN | TYPE |
  |---|---|
  | before you start | `/in-your-own-words` · `/sharpen` · `/reframe` |
  | a question, no code change | `/how` · `/why` · `/teach` |
  | someone's PR | `/interrogate` |
  | after a long run | `/ketchup` · `/show-me-your-work` |
  | every few weeks | `/reflect` · `/correct` · `/automate-me` |

- Banner: Not sure which one? `/poteto-help`.

### 09 Demo

- Title: Same skills, a faster engine
- Three boxes:
  - **AGENT** · OpenCode (Thoughtworks Radar: Adopt)
  - **MODEL** · Qwen 3.8 27B on Cerebras, about 1,800 tokens/s
  - **SKILLS** · pstack, through the community OpenCode port
- Setup commands:

  ```bash
  opencode auth login              # pick Cerebras, paste the key
  npx open-pstack --only opencode
  ```

- Then switch to the terminal. Prompt: `/poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.`
- Watch for: the playbook steps · the repro fails · the same repro passes.

### 10 Who it's for

- Title: Who it's for
- Box, GOOD FIT:
  - bugs that don't reproduce on the first try
  - migrations and refactors across many files
  - work you hand off overnight, with a clear finish line
  - teams that want agents to show proof, not claims
- Box, MAYBE NOT:
  - one-line fixes and quick questions. The ceremony costs more than the fix.
  - tight token budgets. Top models on most roles, review panels of three.
  - Cursor-only parts in Claude Code: Automations, Bugbot, cloud agents.
  - stable defaults. They change often. Code model in October: Grok 4.7. In December: Claude Opus 5.5.
- Banner: Even if you never install it, read the 24 principles.

### 11 Its neighbors on the Radar

- Title: Not on the Radar. Its neighbors are.
- Table:

  | BLIP | RING | WHAT IT SAYS ABOUT PSTACK |
  |---|---|---|
  | Superpowers | Assess, Apr 2026 | same idea: a workflow plugin made of skills |
  | mattpocock/skills | Trial, Nov 2026 | the small, composable version |
  | Unattended overnight agentic builds | Trial, Nov 2026 | pstack has playbooks for this |
  | Agent skill cognitive surrender | Caution, Nov 2026 | don't install 60 skills you haven't read |
  | Blanket frontier model usage | Caution, Nov 2026 | its defaults use top models for most roles |

### 12 Verdict

- Title: Verdict
- Ring bar: HOLD · ASSESS · TRIAL · ADOPT
- Thoughtworks: not on the Radar · Me: ___
- Closing, two lines:
  - A prompt says what you want.
  - pstack makes the agent prove it.
- dbirks.github.io/techradar/2026/pstack/

## Open decisions

- Your ring (slide 12).
- Keep slide 2 or slide 8, not both.
- Demo model: Qwen 3.8 27B (shared tier, 150K tokens/minute cap) or Inkling 2 Small (preview ends 2027-01-13).

## Options to choose from

- **Subtitle:** Make the agent prove it · Go deep first · Agent skills that show their work · One command, twenty-two playbooks · A senior engineer's habits, as skills
- **Slide 3 banner:** You can write all of that in every prompt. Or you can install it once. · Or you can type one command. · pstack writes that part for you. · That's a lot to type every time.
- **Slide 4 title:** pstack: one command, the rest is a library · Learn one command · One door, many rooms · A router, not a toolbox
- **Slide 7 title:** Step 3: steer it, don't rewrite it · Step 3: steer with a word · Step 3: say less
- **Closing line:** A prompt says what you want. pstack makes the agent prove it. · Trust one agent. Then run ten. · Go deep first. Then go wide. · Steal the principles, even if you skip the plugin.
