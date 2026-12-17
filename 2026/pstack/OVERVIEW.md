# pstack: how it is meant to be used

A field guide for David, from the pstack README, the 10-page guide in `docs/guide/`, and the skills themselves (plugin version 0.15.51, December 2026). For research facts and sources see [NOTES.md](NOTES.md).

## The mental model

pstack has four layers. You only touch the top one most days.

| Layer | What it is | How you use it |
|---|---|---|
| **Router** | `/poteto-mode` | Type it at the start of any task that needs rigor. |
| **Playbooks** | 22 step lists inside `poteto-mode` | You don't pick them. The router matches your task to one and copies its steps into the todo list. |
| **Skills** | 36 workflow skills | The playbook calls them as steps need them. You call a few directly. |
| **Principles** | 24 one-rule skills | You never invoke them. You say their names to steer the agent mid-task. |

Plus two subagents (`poteto-agent` does delegated work; Comment Sicko reviews comments) and a dormant Slack-bug automation pack (Cursor only).

The author's intent in one line: say the goal and how you will know it is done, then let `/poteto-mode` do the ceremony. Don't micromanage, and don't list skills in your prompt.

## Day one

1. Install. Claude Code: `/plugin marketplace add cursor/plugins`, then `/plugin install pstack@cursor-plugins`. Commands get a prefix: `/pstack:poteto-mode`.
2. Run `/setup-pstack`. It asks for a budget (large = xhigh reasoning, medium = high, small = medium), detects your models, and writes a rule that maps each role (bug-fix, feature, arena runners, interrogate reviewers, ...) to a model. Re-run it when your models change. In Claude Code, a non-Claude model in a role (the Gemini panel seat) is skipped and that role runs on your session model, so the review panels are Claude-only there.
3. Use `/poteto-mode` for anything that needs rigor. Use plain chat for small stuff.
4. Stuck or unsure which skill fits: `/poteto-help <question>`. It answers and hands you a prompt to send. It does not start work, because a pstack run spends real tokens.

In Cursor, pick `/poteto-mode` and press option+enter to make it a Custom Mode, so it stays in context every turn. Plain enter attaches it to one message only.

## Writing a prompt

Up to five things, one sentence each:

- **Goal:** what is wrong, or what you want.
- **Done check:** something that can pass or fail. "Make it better" or "work for an hour" is not a check.
- **Proof you want to see:** command output, a video, a stored value, a before-and-after number.
- **What you already know:** a symptom, a log line, a job ID, a link.
- **Real constraints:** "repro first", "don't change any code yet", "zero behavior change", "let me review before proceeding".

Leave out the how, and at first leave out your theory of the cause. It narrows the search.

```text
/poteto-mode the csv export drops its last row since yesterday's deploy. failing job id is 4812.
repro first, then fix. done means the 60k-row fixture exports every row. show me the row counts before and after.
```

Once context exists, follow-ups are tiny: `continue`, `do it`, `keep going until done`. When you change subjects, say `new task.` so it re-matches a playbook instead of treating your question as the next step of the old one.

## Example: what a bug fix run looks like

Prompt: `/poteto-mode users get two notifications after a retry. repro first, then fix and verify.`

1. It restates the goal and the smallest change that would meet it.
2. It matches the **Bug fix** playbook and copies its steps into the todo list:
   1. Reproduce it yourself on the real surface (drive the app, don't ask the human to click).
   2. Binary-search the cause: list hypotheses, rule them out with runtime evidence. Uses `/why` for regression history.
   3. Plan the fix. If it crosses a function boundary, `/architect` first. Delegate the code to a `poteto-agent` subagent with a specific scope.
   4. Verify on the same surface. The original repro now passes. "Inconclusive" is not a pass.
   5. Commit the failing repro before the fix (the `/tdd` cadence when a cheap test exists).
   6. Run the **Opening a PR** playbook: worktree, small commits, Conventional Commits title, ready PR.
3. The reply: what was broken, root cause, fix, how it verified, with the failing-then-passing output pasted verbatim. It names any principle it applied and the decision it changed.

Rules that hold during the run: anything reversible goes ahead without asking. It always stops before force-push to a shared branch, deploys, data deletion and customer messages.

## The 22 playbooks, grouped

| Group | Playbooks |
|---|---|
| Understand | investigation (read-only questions) |
| Fix and tune | bug fix · perf · hillclimb (loop on one metric) · runtime forensics (live leak, CPU spin) · trace forensics (cpuprofile, heap snapshot) |
| Build | feature · refactoring · prototype · visual parity |
| Skills | authoring a skill · eval (blinded test of a skill or prompt change) |
| Ship | opening a PR (ends every code playbook) · babysit (drive a PR to merge-ready) · shipping (land a verified stack) |
| Run unattended | autonomous run · autopilot-full (queue of PRs to merged) · autopilot-stack (same, you merge) |
| Session hygiene | session pickup · pause safely · multi-phase plan · worktree cleanup |

No match, or big unattended work: it routes to `/figure-it-out`, which designs a custom playbook with phases and a decision log.

## The 36 skills, by when you would reach for them

**Before you start: aim the prompt** (run only when you type them)

- `/in-your-own-words`: agent plays back your goal and the problem. Catches misreadings early.
- `/sharpen`: rewrites your prompt to ask for what an expert would do. Does not do the task.
- `/reframe`: when you can't name what you are building. Gives expert terms, checked example projects, and a rewritten description.

**Understand the code**

- `/how`: walkthrough of how a subsystem works.
- `/why`: why it was built this way, from commits and PR discussion, not from the code.
- `/teach`: `/how` + `/why` woven into one explanation, built diagram by diagram.
- `/recall`: rebuilds your recent context on a topic from chat history.
- `/blast-radius`: what a small change could break, proven by running code.

**Design**

- `/architect`: settle the caller's usage, types and module shape before code crosses a function boundary.
- `/arena`: N parallel attempts at the same thing, then take the best parts.
- `/swarm`: N parallel workers over different slices, one aggregated report.
- `/interrogate`: several models try to break a diff; only findings a run proves survive.

**Build and clean**

- `/tdd`: failing test first, then the fix.
- `/unslop`: removes AI tells from writing.
- `/no-comments`: strips comments before review, with Comment Sicko checking.
- `/technical-writing`: doc standard (Diátaxis, Google style, STE, Global English).
- `/typescript-best-practices`: type discipline in TS syntax.
- `/bro`: restate the last message in plain words.

**Verify**

- `/benchmark-checklist`: vets a measured number before you report it.
- `/create-verification-skill` / `/maintain-verification-skill`: generate and keep current a project-local skill that drives your app and proves behavior.
- `/create-formal-verification-skill` / `/maintain-formal-verification-skill`: same, for properties tests can't reach (races, retries, state machines) with a model checker or prover.
- `/statechart`: draw a TLA+ model or Lean 4 proof as Mermaid, with the rule breaks marked.

**Catch up and audit**

- `/ketchup`: what changed since your last message, and every decision waiting on you. `/ketchup-video` does it as a short video.
- `/show-me-your-work`: a decision log (TSV) you can audit; on review it brings in a reviewer from a different model family.

**Make it yours** (see below)

- `/automate-me`, `/reflect`, `/correct`, `/no-prose`, `/figure-it-out`.

**Setup and help:** `/setup-pstack`, `/poteto-help`, `/poteto-mode`.

**Niche:** `/make-bot-ui` (dashboards whose buttons wake a Grok Bot over a webhook).

## The 24 principles: vocabulary for steering

You don't invoke these. `/poteto-mode` reads their index at the start of every multi-step task. You say a name when the agent drifts, and it must say which decision the rule changed.

```text
use subtract before you add. delete the obsolete adapters first, then design what's left.
apply prove it works. run the real import flow and show me the written records.
```

- **Core:** laziness protocol · foundational thinking · redesign from first principles · attack the premise · subtract before you add · minimize reader load · outcome-oriented execution · experience first · exhaust the design space · build the lever
- **Architecture:** model the domain · boundary discipline · type system discipline · make operations idempotent · migrate callers then delete legacy APIs · separate before serializing shared state
- **Verification:** prove it works · fix root causes · sequence work into verifiable units · test behavior, not implementation · explain the number
- **Delegation:** guard the context window · never block on the human
- **Meta:** encode lessons in structure

The guide's advice: don't memorize them. Skim once, then come back when you catch the agent doing something a name would have stopped.

## Going unattended

The guide's rule is trust before loops. Run unattended only after:

- you did the task once by hand or watched an agent do it,
- the agent has your tools (verify skill, profiler, logs),
- every stage proves its work and can stop the line,
- you turned repeated failures from past transcripts into checks.

The overnight contract: goal, a pass/fail finish condition, a fresh worktree, permissions you pre-answer, an escape hatch.

```text
/poteto-mode im going to bed. migrate every caller to the new parser in a fresh worktree off <base>.
done means zero old callers, all parser fixtures pass, old api deleted.
keep a decision log. don't ask me before committing.
/loop until done. if you're truly stuck after a few hours, stop and write up why.
```

In Claude Code, use `/goal` for the "until done" part. Send `/pstack:poteto-mode <task>` first, then `/goal <finish condition>`. A small, fast model checks the condition after every turn and starts another turn until it holds. It only reads the conversation, so the condition must be something Claude's output can show (a test run, an exit code). Use auto mode so goal turns don't stop for permission prompts. Cursor's `/loop` and Claude Code's `/loop` repeat on a timer instead.

"A duration is not a finish condition." In the morning: `/show-me-your-work catch me up on what you did last night`, read its Attention section first. `/loop` and Cursor Projects (a coordinator agent that runs cloud subagents) are Cursor features; in Claude Code, worktrees take the place of cloud agents.

## Making your own "david-mode"

The intended path, from the guide's "Make it yours" page: start small. Prompt plainly, watch where agents fail, and add a skill or a check when the same failure shows up twice.

| Tool | What it does | When |
|---|---|---|
| `/automate-me` | Reads your recent transcripts, finds your repeated preferences (replies, delegation, verification, code, prose, process), asks which are really you, drafts `<your-name>-mode/SKILL.md`, runs it through `/unslop`, opens a PR. `/automate-me update my mode skill...` refreshes it from new history only. | After some weeks of using pstack |
| `/reflect` | After one task, proposes skill edits sorted into Accepted / Rejected / Backlog. Waits for approval. | Right after a task that taught you something |
| `/correct` | Mines commits, reverts and review comments for repeated agent mistakes. Fixes each class at the highest level that works: architecture, then types/lint/CI, then tests, docs last. Proves each new check fails on a real past mistake. | When you keep correcting the same thing |
| `/no-prose` | Audits AGENTS.md, CLAUDE.md, rules and skills. Turns enforceable claims into code; deletes text that fails a blinded ablation. | When instruction files grow |
| Authoring playbook | `/poteto-mode write a skill for verifying database migrations in this repo` | You know the workflow you want to capture |
| Eval playbook | Blinded test of whether a skill change changes behavior | Before you trust a skill change |

Note the split: `/reflect` improves skills from one session; `/correct` changes the repo so a mistake class can't come back. This is the "inverse pyramid of trust" in practice: code checks first, prose last.

`/automate-me` writes to `.cursor/skills/` through Cursor's `create-skill` flow. In Claude Code, expect to move the result to `.claude/skills/` yourself (not yet tested).

## Where to install it

Almost every pstack skill sets `disable-model-invocation: true`. Claude never loads them on its own; they run only when you type them or `poteto-mode` calls them. So a user-level install sits quietly in repos where you don't use it. Check its always-on token cost with `claude plugin details pstack`.

| Option | How | Fits when |
|---|---|---|
| User scope (recommended to start) | `/plugin install pstack@cursor-plugins` | Trying it. It is one person's style, and `/setup-pstack` writes your model choices to `~/.claude/rules/`, which is per user anyway. |
| Project scope | Commit the `enabledPlugins` entry in `.claude/settings.json`. Each teammate still runs `claude plugin install pstack@cursor-plugins --scope project` once per clone. | A team agrees to try it in one repo. Auto-update is off for third-party marketplaces, so versions can drift between people. Pin with `cursor/plugins#<tag>` if a usable tag exists. |
| Vendor or fork | Copy skills into `.claude/skills/` or your own plugin repo | Only once you trim it into your own mode. The upstream changes weekly (about 180 commits in seven months), so a full copy goes stale fast. |

What belongs in a team repo is what pstack produces: the project verification skill from `/create-verification-skill`, the lint rules, types and tests from `/correct`, and a trimmed team mode once you have one.

## Pitfalls the author calls out

- Listing skills in the prompt. The playbook already orders them; your list drops steps.
- Giving a duration instead of a finish condition.
- Sharing your theory of the cause too early.
- Running several local agents in one working tree. Ask for a worktree each.
- Using it for one-line edits. The ceremony costs tokens and time.
