# pstack — working research notes

Updated: 2026-12-16. Working material, not slides or a verdict. Facts come from the upstream repo (cloned 2026-12-16, plugin version 0.15.51) unless a source is named. Counts and model defaults change often; recheck before the talk.

## Contents

- [What it is](#what-it-is)
- [Timeline](#timeline)
- [What is in the box](#what-is-in-the-box)
- [How poteto-mode works](#how-poteto-mode-works)
- [Models and cost](#models-and-cost)
- [Using it outside Cursor](#using-it-outside-cursor)
- [The philosophy behind it](#the-philosophy-behind-it)
- [Radar context](#radar-context)
- [Trade-offs](#trade-offs)
- [Open questions and next steps](#open-questions-and-next-steps)
- [References](#references)

## What it is

- A Cursor plugin in `cursor/plugins`, folder `pstack/`. Author in the manifest: Lauren Tan. License: MIT.
- "p" is for poteto, Lauren Tan's handle. She has worked at Meta and Netflix, is at Cursor, and is on the React core team (React Compiler). Cursor is now part of SpaceXAI (acquisition closed 2026-08-14); her recent talk lists her on the Grok Bot team.
- Tagline: "if you want to go fast, go deep first." README pitch: write less code, but higher-quality code; "fearless parallelism" comes from trusting one agent first.
- Everything is plain Agent Skills format (`SKILL.md` folders), so the content is portable even where the plugin wrapper is not.

## Timeline

| Date | Event | Source |
|---|---|---|
| 2026-05-22 | "Add pstack plugin" commit lands in `cursor/plugins` | git log |
| 2026-05 | Launch post: "My Cursor skills were used 10,000 times last week by our engineering team. So I'm open sourcing them." | cursor.com landing page (now redirects to grok.com) |
| 2026-08-12 | Maven workshop "How Cursor Turned AI Agents Into Better Engineers" (Lauren Tan, Colin Matthews) | maven.com |
| 2026-08-14 | SpaceXAI closes the Cursor acquisition | press |
| 2026-10 | Community port `pstack-claude` v0.9.86 tracks upstream v0.15.25 | runtimewire |
| 2026-11-14 | Talk "All Code Is Slop (Except Mine)" published (AI Engineer CODE 2026, per one write-up) | everydev, ai-heartland |
| 2026-12-03 | Latest pstack commit in the clone: `/no-prose`, eval playbook controls, `/reframe` recipe | git log |

About 179 commits touch `pstack/` between May and December 2026. It moves fast.

Usage claim mismatch: the launch page says 10,000 runs in a week; Flavio Copes's write-up says 9,000. Both are the author's own numbers, not independent counts.

## What is in the box

Counted from the repo on 2026-12-16. Third-party write-ups give other numbers (23, 32, 51 skills) because they counted at other versions or counted differently.

- **36 workflow skills.** Entry points: `/poteto-mode` (router), `/setup-pstack` (models), `/poteto-help` (which skill fits).
  - Understand: `how`, `why`, `teach`, `recall`, `ketchup`, `ketchup-video`, `bro`
  - Design: `architect`, `arena` (N parallel attempts, take the best parts), `swarm` (N workers over slices, one report), `interrogate` (several models try to break a diff; keep only findings a run proves), `blast-radius`, `reframe`, `sharpen`, `in-your-own-words`
  - Build and clean: `tdd`, `unslop`, `no-comments`, `no-prose`, `technical-writing`, `typescript-best-practices`
  - Verify: `benchmark-checklist`, `create-verification-skill`, `maintain-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill`, `statechart` (TLA+ or Lean 4 to Mermaid)
  - Meta: `figure-it-out` (designs a playbook when none fits), `show-me-your-work` (decision log as TSV), `reflect`, `correct`, `automate-me` (drafts your own `<name>-mode` from your transcripts)
  - Other: `make-bot-ui` (Grok Bot webhook dashboards)
- **24 principle skills**, one rule each, grouped core / architecture / verification / delegation / meta. Examples: laziness protocol, subtract before you add, build the lever, make illegal states unrepresentable, prove it works, guard the context window, never block on the human, encode lessons in structure.
- **22 playbooks** inside `poteto-mode`: investigation, bug fix, perf, hillclimb, runtime forensics, trace forensics, feature, refactoring, prototype, visual parity, authoring a skill, eval, babysit, shipping, autonomous run, autopilot-full, autopilot-stack, session pickup, pause safely, multi-phase plan, worktree cleanup, opening a PR.
- **2 subagents:** `poteto-agent` (every delegate reads the full `poteto-mode` skill first, so style does not drift) and Comment Sicko (read-only comment reviewer behind `no-comments`).
- **Benny automation pack** (dormant, Cursor-only): triages Slack bug reports, then reproduces and fixes confirmed bugs.
- **Not bundled:** `/deslop`, `control-cli`, `control-ui` live in the separate `cursor-team-kit` plugin.
- **No planning skills on purpose.** README: "i don't believe in planning. the best spec is code." Prototype instead of debating.

## How poteto-mode works

From `skills/poteto-mode/SKILL.md` (110 lines, `disable-model-invocation: true`, so you must type it).

1. Restate the goal and the smallest change that meets it.
2. Match the task to a playbook. Copy its steps verbatim into the todo list. No match, or big unattended work, goes to `figure-it-out`.
3. Route to other skills as steps fire. Code: name the data shape first; across a function boundary, `architect`; contested design, `interrogate`; prose, `unslop`; a measured number, `benchmark-checklist`.
4. Delegate code to background `poteto-agent` subagents, each with an explicit model. The lead reviews every diff and writes its own summary. Fresh subagent per fix round by default.
5. Verify on the real artifact. "Inconclusive" is not a pass.
6. Code playbooks end in the opening-a-PR playbook: worktree, small commits, Conventional Commits title, ready (not draft) PR.

Autonomy rules: reversible work proceeds without asking. Always pause for force-push to shared branches, deploys, data deletion, customer messages. "Going to bed" / "don't stop" means keep going. Candor over sycophancy: "No is an acceptable answer."

Reply style rules: short declarative sentences, no long dash, no colon as a connector, label each claim measured / inferred / guess, never hand the human a check the agent could run.

To keep it on across turns in Cursor, make it a Custom Mode (option+enter). Pairs with Cursor's `/loop` for multi-hour runs.

Example prompts from the README:

```text
/poteto-mode this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro first, then fix and verify.
/poteto-mode i'm going to bed. land the stack even if ci flakes. i want everything merged by morning.
/interrogate review this pr.
```

## Models and cost

Current defaults (README and `poteto-mode` SKILL.md, December 2026):

- Code, prose, judgment: Claude Opus 5.5 at xhigh. Trivial mechanical edits and verification: Opus 5.5 at high. No role runs above xhigh.
- Review and design panels: one seat each on Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Neon.
- Fable 5.2 runs outside a panel only when you name it, or after two Opus 5.5 runs of the same brief fail.
- `/setup-pstack` detects your models and writes a per-role rule (`~/.cursor/rules/pstack-models.mdc`, or `~/.claude/rules/pstack-models.md` in Claude Code).

The defaults have moved. Flavio Copes's October write-up lists Grok 4.7 as the default code model, with Opus for the hardest work and judgment. Worth a line in the talk: the defaults are opinion and they track the model market.

Cost: every role on a frontier model, plus panels and arenas, burns tokens fast. Mitigations from the docs: smaller reasoning budget, shorter panel lists, use `/poteto-mode` only for the hard work. Compare Radar blip "blanket frontier model usage" (Caution).

## Using it outside Cursor

- **Claude Code, official:** `/plugin marketplace add cursor/plugins`, then `/plugin install pstack@cursor-plugins`. Commands get a prefix: `/pstack:poteto-mode`, `/pstack:setup-pstack`. The marketplace installs a generated copy from `harness/pstack/claude-code`. Auto-update is off by default for third-party marketplaces.
- `docs/harness/claude-code.md` maps Cursor names to Claude Code (`Task` to `Agent`, cloud agents to worktrees, model slugs to `model` + `effort`). Cursor-only steps (Automations, Bugbot, cloud agents) are skipped with a one-line note.
- **Community ports:** `michael-denyer/pstack-claude` (Claude Code, Codex, Copilot, Pi, OpenCode, Gemini CLI and more, with a routing hook that can start `poteto-mode` automatically), `pi-pstack` for Pi, `open-pstack`.

## The philosophy behind it

From the talk "All Code Is Slop (Except Mine)" (summaries by Sean Weldon, ai-heartland; video https://youtube.com/watch?v=O_zcc6Xl12g, not yet watched):

- Trust first, parallelism after. Make one agent reliable before you scale out.
- Inverse pyramid of trust: deterministic checks at the base (types, lint, compilers, tests, architecture), verification in the middle (runtime and formal), prose (rules, skills, AGENTS.md) at the top, reserved for judgment calls. Human review is the most expensive catch.
- A repeated agent mistake becomes a code check, not another line in AGENTS.md. pstack's `/correct`, `/no-prose` and the "encode lessons in structure" principle carry this idea.
- Her numbers (self-reported): about 3,000 PRs to production in a month for her, about 11,000 for the team, revert rate near 0.5%.
- Talk theme matches the Radar Volume 35 theme of harness engineering.

## Radar context

pstack is **not a blip**. Checked with the `setchy/thoughtworks-tech-radar-volumes` dataset (Volumes 34 and 35) and the Volume 35 Tools page. One GitHub issue (`eitri-edd/AI-PDLC#60`) says "Thoughtworks Radar, Apr 2026: Assess". That cannot be right: pstack was published on 2026-05-22, after Volume 34. Treat it as wrong.

Related blips to frame the talk:

| Blip | Ring | Volume | Why it matters for pstack |
|---|---|---|---|
| Superpowers | Assess | 34 (Apr 2026) | Closest analog: a workflow plugin built from composable skills (brainstorm, plan, TDD, review). |
| mattpocock/skills | Trial | 35 (Nov 2026) | A lighter skill library the Radar does recommend. Small and composable is the contrast with pstack's size. |
| Agent skill cognitive surrender | Caution | 35 | Adopting big community skill libraries without understanding them. The main risk with pstack. |
| Agent instruction bloat | Caution | 34, 35 | Long instruction sets go stale and contradict. pstack's own `/no-prose` and "encode lessons in structure" push against this. |
| Blanket frontier model usage | Caution | 35 | pstack's defaults put Opus xhigh on most roles. |
| Unattended overnight agentic builds | Trial | 35 | pstack's autonomous-run and "going to bed" playbooks. |
| Subagents for better context management | Trial | 35 | `guard-the-context-window` principle; background `poteto-agent` delegates. |
| Agent plugin marketplace | Trial | 35 | How pstack ships (Cursor marketplace, Claude Code marketplace). |
| Team of coding agents | Assess | 34 | `arena`, `swarm`, `interrogate` review panels. |
| Agent Skills | Trial | 34 | The format pstack is written in (see `2026/agent-skills`). |

## Trade-offs

For:
- Rigor by default: reproduce first, verify on the real artifact, multi-model review that keeps only proven findings.
- One entry point. You describe a result and a check; it picks the playbook.
- Plain Markdown skills under MIT. Easy to read, fork and adapt (`/automate-me` makes your own mode).
- Strong author track record and heavy internal use.

Against:
- Heavy. Ceremony is wasted on one-line edits and simple questions (Flavio Copes, and the docs say the same).
- Token cost with frontier models on every role and multi-seat panels.
- Cursor-first. Some features (Automations, Bugbot, cloud agents, `cursor-team-kit`) do not exist in Claude Code.
- Fast-moving opinions. Defaults and counts change weekly; the README pins one person's style.
- GitHub-centric PR flow (`gh`, stacked PRs).
- Cognitive surrender risk if a team installs it and stops reading what it does.

## Open questions and next steps

- [ ] Confirm the talk slot length and audience (past talks were five-minute lightning talks).
- [ ] Decide David's own ring. Candidates: Assess (try for hard tasks, mine the principles) or Trial.
- [ ] Hands-on: install in Claude Code, run `/pstack:setup-pstack`, then `/pstack:poteto-mode` on a small real bug. Record token cost and wall time.
- [ ] Watch the "All Code Is Slop" video; confirm venue, numbers and the pyramid wording.
- [ ] Find the original launch post on X and the "How I Use Cursor" article for exact quotes and dates.
- [ ] Compare one task with and without pstack, or against Superpowers / mattpocock/skills.
- [ ] Pick a demo moment: the playbook todo list appearing, or `/interrogate` dismissing unproven findings.

## References

- pstack README: https://github.com/cursor/plugins/blob/main/pstack/README.md
- poteto-mode skill: https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/SKILL.md
- Claude Code adapter: https://github.com/cursor/plugins/blob/main/pstack/docs/harness/claude-code.md
- pstack guide: https://github.com/cursor/plugins/tree/main/pstack/docs/guide
- Cursor marketplace listing: https://cursor.com/marketplace/cursor/pstack
- Flavio Copes, "A deep dive into pstack": https://flaviocopes.com/pstack/
- Flavio Copes, "What is poteto-mode in pstack?": https://flaviocopes.com/poteto-mode/
- Talk summary (Sean Weldon): https://www.sean-weldon.com/blog/2026-11-17-all-code-is-slop-except-mine-lauren-tan-spacexsi
- Talk video (unverified): https://youtube.com/watch?v=O_zcc6Xl12g
- Maven workshop: https://maven.com/p/e23d9c/how-cursor-turned-ai-agents-into-better-engineers
- pstack-claude port: https://github.com/michael-denyer/pstack-claude
- Radar dataset used for the blip check: https://github.com/setchy/thoughtworks-tech-radar-volumes

## Lauren Tan background and the overnight story (added 2026-12-17)

- pstack README: worked with millions of lines of code at Meta, Netflix and Cursor; on the React core team, helps build and maintain React Compiler.
- Interview archive (poteto.fyi/en/interviews): left Meta, took a month off for burnout; at Cursor worked on agent window performance; now on the Grok Bot engineering team at SpaceXAI. Grok Bot went from first line of code to launch in seven weeks (launched 2026-08-13).
- SpaceX completed the Cursor acquisition on 2026-08-14 ($60B, all stock). xAI was renamed SpaceXAI in July 2026. Talk listings write "SpaceXSI" or "SpaceX SI"; the company name in press is SpaceXAI.
- Origin: she spent much of the day watching one agent, so she wrote down how she would do the work as skills (Matt Pocock Q&A, 2026-10-03).
- Trust curve (her framing): watch one agent and correct it → write the fix into a skill → verification skills so agents run the app → squad of bots → agents merge their own PRs. "There is no shortcut, because this curve is really your own personal trust in agents."
- Overnight: one morning she woke to about 20 PRs already merged and reviewed them on main. Now she reads the commit history in the morning instead of reviewing every line. Morning audit: revert anything wrong, add a lint rule.
- Before overnight merges (tenten summary of her Oct 2 interview): a verification skill for every app, lint rules for recurring mistakes, a verifier swarm that must return clean on the exact patch, CI green on a head rebased onto trunk. She says installing pstack alone does not get you there; the checks took months.
- Numbers, all self-reported: about 1,000 PRs in one month, then about 2,500 in August 2026 (The Neuron counted 2,462). Much of it is "gardening": restructuring and deleting patterns.
- One outside side-by-side (Rob O'Shaughnessy): about 30 minutes without pstack, about an hour with it; the pstack run caught three hallucinated claims.

## Core features worth a slide

- **Verification skill + feature map.** `/create-verification-skill` interviews the repo and writes `.cursor/skills/verify-<app>/` with Launch, Doctor, Drive, Evidence, Cleanup sections, plus `features/` (README index + one file per feature with four H2s: Sub-features, How to get to it, Driving it, Proof). It proves itself end to end once. `/maintain-verification-skill` keeps the map current (daily, ideally scheduled). Worked example in `skills/create-verification-skill/references/feature-map-example/` (a Notes app driven by a `control-notes` CLI).
- **Control CLI.** Guide advice: when agents keep writing throwaway scripts to click through the app, build a small CLI the skill calls. Traits: few composable commands, `--dry-run`, progressive subcommands, errors that say what to do, rich `--help`, JSON output.
- **Blinded skill evals.** Eval playbook: preregister checks, control arm, no "eval/test/judge/benchmark" in anything the candidate sees, k ≥ 2 trials, deterministic grading first, one judge from another vendor, read every output. She loops skill changes until 10/10.
- **Scripts in skills.** `poteto-mode/scripts` (`watch-pr`, `worktree-audit.sh`), `show-me-your-work/scripts/log.sh`, a full `statechart` toolchain (TLA+/Lean to Mermaid).

Sources: https://poteto.fyi/en/interviews/ · https://developer.tenten.co/pstack-verification-agent-merge · https://xiaohu.ai/en/article/cursor-agent-team-24x7/ · https://cursor.com/en-US/blog/joining-spacex
