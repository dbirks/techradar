# pstack demo plan — draft

Goal: in about 75 seconds, show that one `/poteto-mode` prompt turns into a playbook, a todo list, a reproduced bug, a fix and a passing check. Fast inference makes that fit in a lightning talk.

## Stack

| Part | Choice | Why |
|---|---|---|
| Harness | OpenCode 2 | Native Cerebras provider (`opencode auth login`). Radar Volume 35: Adopt. |
| Skills | pstack via the community port `michael-denyer/pstack-claude` (`npx open-pstack --only opencode`) | The official plugin targets Cursor and Claude Code only. The port adds routing in OpenCode root sessions and registers `pstack:poteto-agent` as a subagent. |
| Model | Cerebras, OpenAI-compatible API at `https://api.cerebras.ai/v1` | Generation at roughly 1,000–2,000 tokens/s, depending on the model. |

Not Claude Code: it needs an Anthropic-compatible API, and Cerebras serves an OpenAI-compatible one.

## Which Cerebras plan and model

To confirm on sign-up (checked 2026-12-16):

- Self-serve ("shared") API models listed: Inkling 2 Small, Qwen 3.8 27B, GPT OSS 120B. GLM 5.1 and Kimi K2.7 Code are listed as Dedicated only.
- Cerebras Code subscription ($50 Pro, $200 Max) gives one coding model at high speed. Its page names GLM 4.7.
- Pick the strongest model with reliable tool calls. Test tool calling with OpenCode before anything else.
- Check rate limits and the context window. pstack's `poteto-mode` skill plus a playbook plus principle files is a lot of context per turn.

## Setup before the talk

1. Install OpenCode 2. `opencode auth login`, pick Cerebras, paste the key.
2. `npx open-pstack --only opencode`. Restart OpenCode. Check the routing: `opencode api get /api/skill` should list the `pstack-` skills.
3. Run `setup-pstack` and map **every role** to the one Cerebras model. Otherwise the defaults name Claude and Gemini models that this setup cannot reach.
4. Build a tiny demo repo with one seeded bug and a one-line test command. Candidates:
   - An export that writes duplicate rows when a retry lands mid-run (matches the README example).
   - A double-click on "submit" that sends two emails.
   - Pagination that skips the last item.
5. Rehearse the exact prompt 10+ times. Record the best run as the fallback.

## On stage

1. Slide 8 shows the three onboarding commands. Do not type them live.
2. Switch to the terminal. Type:
   `/poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.`
3. Point at three moments, nothing else:
   - The **Bug fix** playbook steps land in the todo list.
   - The repro **fails** before the fix.
   - The same repro **passes** after the fix.
4. If it stalls past about 60 s, switch to the recording.

## Honest caveats to say or show

- One fast open model replaces pstack's mix of frontier models. The review panels lose model diversity, which is part of the point of `/interrogate`.
- Speed makes the flow watchable. It does not prove that the same model writes code as well as the defaults.
- The OpenCode port is community-maintained, not from Lauren Tan or Cursor.

## Open questions

- [ ] Which Cerebras model and plan? Confirm the tokens/s figure for that model.
- [ ] Does the chosen model follow the long `poteto-mode` instructions, or does it skip steps?
- [ ] Does subagent delegation work in OpenCode with that model?
- [ ] Live or recorded first? Room network and API rate limits decide.
- [ ] Backup plan: the same prompt in Claude Code with the official plugin, recorded and sped up.
